import { randomUUID } from "node:crypto";
import { expect, test } from "@playwright/test";
import { call, templateInput } from "./fixtures.js";
import { PrismaClient } from "../../backend/node_modules/@prisma/client/default.js";

const password = "RegressionStudent!123";

test("un participante autorizado se inscribe, entrega, aprueba y verifica su certificado", async ({ page, playwright }) => {
  test.setTimeout(60_000);
  const admin = await playwright.request.newContext();
  const outsider = await playwright.request.newContext();
  try {
    await call(admin, "POST", "/auth/login", 200, {
      email: process.env.E2E_ADMIN_EMAIL ?? "admin@example.gov",
      password: process.env.E2E_ADMIN_PASSWORD ?? "RegressionAdmin!123"
    });
    const student = page.context().request;
    const suffix = randomUUID();
    const email = "student-" + suffix + "@example.test";
    const account = { email, password, firstName: "Prueba", lastName: "Participante" };
    await call(student, "POST", "/auth/register", 403, account);
    const organization = await call(admin, "POST", "/organizations", 201, { name: "Organización del curso", slug: "course-" + suffix });
    const external = await call(admin, "POST", "/organizations", 201, { name: "Organización externa", slug: "external-" + suffix });
    await call(admin, "POST", "/users/authorized-emails", 201, { email, role: "student", organizationId: organization.id });
    await call(student, "POST", "/auth/register", 201, account);
    await call(student, "POST", "/auth/register", 409, account);
    await page.goto("/login");
    await page.getByLabel("Correo electrónico").fill(email);
    await page.getByLabel("Contraseña", { exact: true }).fill(password);
    await page.getByRole("button", { name: "Iniciar sesión", exact: true }).click();
    await expect(page).toHaveURL(/\/learning$/);
    const user = await call(student, "GET", "/auth/me", 200);
    await call(student, "GET", "/settings", 403);
    const template = await call(admin, "POST", "/certificates/templates", 201, templateInput("E2E " + suffix));
    const course = await call(admin, "POST", "/courses", 201, {
      title: "Curso E2E " + suffix,
      description: "Curso para comprobar el ciclo académico",
      category: "Pruebas " + suffix, difficulty: "BEGINNER", durationMinutes: 5, passingGrade: 70,
      accessType: "USERS", accessUserIds: [user.id], certificateTemplateId: template.id,
      organizationId: organization.id
    });
    await call(admin, "PATCH", "/courses/" + course.id, 400, { status: "PUBLISHED" });
    const block = await call(admin, "POST", "/blocks", 201, { courseId: course.id, title: "Bloque E2E" });
    const topic = await call(admin, "POST", "/topics", 201, { blockId: block.id, title: "Lección E2E" });
    const assignment = {
      topicId: topic.id, type: "ASSIGNMENT", points: 10, maxAttempts: 1,
      content: { fields: [{ label: "Respuesta", type: "textarea", required: true }] }
    };
    const first = await call(admin, "POST", "/activities", 201, { ...assignment, title: "Primera tarea" });
    const second = await call(admin, "POST", "/activities", 201, { ...assignment, title: "Segunda tarea" });
    await call(student, "PATCH", "/courses/" + course.id, 403, { status: "PUBLISHED" });
    await call(admin, "PATCH", "/courses/" + course.id, 200, { status: "PUBLISHED" });
    await page.reload();
    const card = page.getByRole("article").filter({ hasText: course.title });
    await card.getByRole("button", { name: "Inscribirme" }).click();
    await card.getByRole("link", { name: "Abrir curso" }).click();
    await expect(page).toHaveURL(new RegExp("/courses/" + course.id + "/class$"));
    const enrollments = await call(student, "GET", "/enrollments?mine=true", 200);
    const enrollment = enrollments.find(item => item.courseId === course.id);
    expect(enrollment?.id).toBeTruthy();
    const claim = "/certificates/enrollments/" + enrollment.id + "/claim";
    const outsiderEmail = "outsider-" + suffix + "@example.test";
    await call(admin, "POST", "/users/authorized-emails", 201, { email: outsiderEmail, role: "student" });
    const externalUser = await call(outsider, "POST", "/auth/register", 201, { ...account, email: outsiderEmail });
    await call(outsider, "POST", "/auth/login", 200, { email: outsiderEmail, password });
    const outsiderCatalog = await call(outsider, "GET", "/courses/catalog", 200);
    expect(outsiderCatalog.map(item => item.id)).not.toContain(course.id);
    for (const term of [course.title, course.category]) {
      const searchPath = "/courses/catalog?search=" + encodeURIComponent(term);
      const authorizedMatches = await call(student, "GET", searchPath, 200);
      expect(authorizedMatches.map(item => item.id)).toEqual([course.id]);
      const unauthorizedMatches = await call(outsider, "GET", searchPath, 200);
      expect(unauthorizedMatches).toEqual([]);
    }
    await call(outsider, "POST", claim, 403);
    const reviewerRole = await call(admin, "POST", "/roles", 201, {
      displayName: "Revisor externo " + suffix,
      scope: "ORGANIZATION",
      permissions: ["grades.review", "courses.view"]
    });
    await call(admin, "PATCH", "/users/" + externalUser.id, 200, {
      role: reviewerRole.name, organizationId: external.id
    });
    await call(outsider, "POST", "/auth/login", 200, { email: outsiderEmail, password });
    await call(student, "POST", claim, 409);
    const attemptPath = id => "/progress/activities/" + id + "/attempts";
    const answer = { response: { Respuesta: "Evidencia de aprendizaje" } };
    await call(student, "POST", attemptPath(second.id), 409, answer);
    await call(student, "POST", attemptPath(first.id), 400, { response: {} });
    for (const activity of [first, second]) {
      const submissions = await Promise.all([
        call(student, "POST", attemptPath(activity.id), undefined, answer),
        call(student, "POST", attemptPath(activity.id), undefined, answer)
      ]);
      expect(submissions.map(result => result.status).sort()).toEqual([201, 409]);
      const attempt = submissions.find(result => result.status === 201).payload.data;
      expect(attempt.status).toBe("PENDING_REVIEW");
      const pending = await call(admin, "GET", "/grades/pending", 200);
      expect(pending.filter(item => item.enrollmentId === enrollment.id && item.activityId === activity.id).map(item => item.id)).toEqual([attempt.id]);
      await call(student, "POST", attemptPath(activity.id), 409, answer);
      const review = "/grades/attempts/" + attempt.id + "/review";
      const externalPending = await call(outsider, "GET", "/grades/pending", 200);
      expect(externalPending.map(item => item.id)).not.toContain(attempt.id);
      await call(outsider, "PATCH", review, 403, { score: 1 });
      await call(student, "PATCH", review, 403, { score: 10 });
      await call(admin, "PATCH", review, 400, { score: 11 });
      const graded = await call(admin, "PATCH", review, 200, { score: 10 });
      expect(graded.status).toBe("GRADED");
      await call(admin, "PATCH", review, 409, { score: 10 });
    }
    const [certificate, duplicateClaim] = await Promise.all([
      call(student, "POST", claim, 201),
      call(student, "POST", claim, 201)
    ]);
    expect(duplicateClaim.certificateId).toBe(certificate.certificateId);
    const certificates = await call(student, "GET", "/certificates", 200);
    expect(certificates.filter(item => item.courseId === course.id)).toHaveLength(1);
    const publicClient = await playwright.request.newContext();
    try {
      const verified = await call(publicClient, "GET", "/certificates/verify/" + certificate.certificateId, 200);
      expect(verified.certificateId).toBe(certificate.certificateId);
    } finally {
      await publicClient.dispose();
    }
    await call(student, "POST", "/auth/logout", 204);
    await call(student, "GET", "/auth/me", 401);
    await call(student, "POST", "/auth/forgot-password", 202, { email });
    const mailpit = process.env.E2E_MAILPIT_URL ?? "http://localhost:8025";
    let messageId;
    await expect.poll(async () => {
      const response = await student.get(mailpit + "/api/v1/messages");
      if (!response.ok()) return undefined;
      const inbox = await response.json();
      messageId = inbox.messages.find(message => message.To.some(recipient => recipient.Address === email))?.ID;
      return messageId;
    }).toBeTruthy();
    const message = await student.get(mailpit + "/api/v1/message/" + messageId);
    expect(message.ok()).toBeTruthy();
    const token = (await message.json()).Text.match(/token=([a-f0-9]{64})/)?.[1];
    expect(token).toBeTruthy();
    const newPassword = "NewRegressionStudent!456";
    await call(student, "POST", "/auth/reset-password", 200, { token, password: newPassword });
    await call(student, "POST", "/auth/reset-password", 400, { token, password: newPassword });
    await call(student, "POST", "/auth/login", 401, { email, password });
    await call(student, "POST", "/auth/login", 200, { email, password: newPassword });
    const unknownEmail = "unknown-" + suffix + "@example.test";
    await call(student, "POST", "/auth/forgot-password", 202, { email: unknownEmail });
    await call(student, "POST", "/auth/forgot-password", 202, { email: unknownEmail });
    await call(student, "POST", "/auth/forgot-password", 429, { email: unknownEmail });
    const prisma = new PrismaClient();
    try {
      const sessionCookie = (await page.context().cookies()).find(cookie => cookie.name === "integrity_token");
      expect(sessionCookie).toBeDefined();
      const claims = JSON.parse(Buffer.from(sessionCookie.value.split(".")[1], "base64url").toString());
      expect(claims.sub).toBe(user.id);
      expect(typeof claims.jti).toBe("string");
      const expired = await prisma.session.updateMany({
        where: { id: claims.jti, userId: user.id, revokedAt: null },
        data: { expiresAt: new Date(0) }
      });
      expect(expired.count).toBe(1);
      await call(student, "GET", "/auth/me", 401);
      await call(student, "GET", "/grades/overview", 401);
    } finally {
      await prisma.$disconnect();
    }
  } finally {
    await outsider.dispose();
    await admin.dispose();
  }
});
