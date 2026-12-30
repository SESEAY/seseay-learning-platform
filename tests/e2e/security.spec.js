import { randomUUID } from "node:crypto";
import { expect, test } from "@playwright/test";
import { call } from "./fixtures.js";

test("la API limita el acceso de un rol personalizado a su organización", async ({ playwright }) => {
  const admin = await playwright.request.newContext();
  const delegate = await playwright.request.newContext();
  try {
    await call(admin, "POST", "/auth/login", 200, {
      email: process.env.E2E_ADMIN_EMAIL ?? "admin@example.gov",
      password: process.env.E2E_ADMIN_PASSWORD ?? "RegressionAdmin!123"
    });
    const suffix = randomUUID();
    const first = await call(admin, "POST", "/organizations", 201, {
      name: "Organización propia", slug: "own-" + suffix
    });
    const second = await call(admin, "POST", "/organizations", 201, {
      name: "Organización externa", slug: "external-" + suffix
    });
    const role = await call(admin, "POST", "/roles", 201, {
      displayName: "Delegado " + suffix,
      scope: "ORGANIZATION",
      permissions: ["organizations.view", "organizations.edit", "roles.create"]
    });
    const email = "delegate-" + suffix + "@example.test";
    const password = "DelegateRegression!123";
    await call(admin, "POST", "/users/authorized-emails", 201, {
      email, role: role.name, organizationId: first.id
    });
    const user = await call(delegate, "POST", "/auth/register", 201, {
      email, password, firstName: "Prueba", lastName: "Delegado"
    });
    await call(delegate, "POST", "/auth/login", 200, { email, password });
    const visible = await call(delegate, "GET", "/organizations", 200);
    expect(visible.map(item => item.id)).toEqual([first.id]);
    await call(delegate, "PATCH", "/organizations/" + first.id, 200, { name: "Nombre actualizado" });
    await call(delegate, "PATCH", "/organizations/" + second.id, 403, { name: "Cambio prohibido" });
    const organizations = await call(admin, "GET", "/organizations", 200);
    expect(organizations.find(item => item.id === second.id)?.name).toBe(second.name);
    await call(delegate, "POST", "/roles", 403, {
      displayName: "Escalada " + suffix, scope: "GLOBAL", permissions: ["settings.edit"]
    });
    await call(admin, "PATCH", "/users/" + user.id, 200, { isActive: false });
    // Keep the original cookie in this context to exercise server-side revocation.
    await call(delegate, "GET", "/auth/me", 401);
    await call(delegate, "POST", "/auth/login", 403, { email, password });

    const upload = (mimeType, content) => call(admin, "POST", "/settings/assets", 400, {
      fileName: "regression-image", kind: "image", mimeType, base64: content.toString("base64")
    });
    await upload("image/png", Buffer.from("not an image"));
    await upload("image/svg+xml", Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" onload="alert(1)"/>'));
    const oversized = Buffer.alloc(4_000_001);
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]).copy(oversized);
    await upload("image/png", oversized);
  } finally {
    await delegate.dispose();
    await admin.dispose();
  }
});
