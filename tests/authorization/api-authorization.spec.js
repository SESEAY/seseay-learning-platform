import { randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";
import { call } from "../e2e/fixtures.js";

const publicRoutes = new Map([
  ["POST /auth/login", 400],
  ["POST /auth/register", 400],
  ["POST /auth/forgot-password", 400],
  ["POST /auth/reset-password", 400],
  ["GET /settings/public", 200],
  ["GET /settings/assets/:id", 404],
  ["GET /certificates/verify/:certificateId", 404],
  ["GET /certificates/verify/:certificateId/image", 404]
]);

async function registeredOperations() {
  const index = new URL("../../backend/src/routes/index.js", import.meta.url);
  const source = await readFile(index, "utf8");
  const imports = new Map(Array.from(
    source.matchAll(/import (\w+) from "(\.\/[^"]+\.routes\.js)";/g),
    match => [match[1], match[2]]
  ));
  const mounts = Array.from(source.matchAll(/router\.use\("(\/[^"]+)", (\w+)\);/g));
  expect(mounts.length).toBeGreaterThan(0);
  expect(mounts.map(match => match[2]).sort()).toEqual([...imports.keys()].sort());

  const operations = [];
  for (const [, prefix, binding] of mounts) {
    const { default: router } = await import(new URL(imports.get(binding), index).href);
    for (const { route } of router.stack) {
      if (!route) continue;
      expect(typeof route.path).toBe("string");
      for (const method of Object.keys(route.methods)) {
        operations.push({ method: method.toUpperCase(), path: prefix + (route.path === "/" ? "" : route.path) });
      }
    }
  }
  return operations;
}

test("cada operación de la API respeta su política de acceso", async ({ playwright }) => {
  test.setTimeout(90_000);
  const admin = await playwright.request.newContext();
  const anonymous = await playwright.request.newContext();
  const restricted = await playwright.request.newContext();
  try {
    const operations = await registeredOperations();
    const identifiers = operations.map(({ method, path }) => method + " " + path);
    expect(new Set(identifiers).size).toBe(identifiers.length);
    for (const key of publicRoutes.keys()) expect(identifiers).toContain(key);

    await call(admin, "POST", "/auth/login", 200, {
      email: process.env.E2E_ADMIN_EMAIL ?? "admin@example.gov",
      password: process.env.E2E_ADMIN_PASSWORD ?? "RegressionAdmin!123"
    });
    const suffix = randomUUID();
    const role = await call(admin, "POST", "/roles", 201, {
      displayName: "Sin permisos " + suffix, scope: "OWN", permissions: []
    });
    const email = "restricted-" + suffix + "@example.test";
    const password = "RestrictedRegression!123";
    await call(admin, "POST", "/users/authorized-emails", 201, { email, role: role.name });
    await call(restricted, "POST", "/auth/register", 201, {
      email, password, firstName: "Cuenta", lastName: "Restringida"
    });
    await call(restricted, "POST", "/auth/login", 200, { email, password });
    const ownAccount = await call(restricted, "GET", "/auth/me", 200);
    await call(restricted, "PATCH", "/auth/me", 400, { roleId: role.id, email: "otro@example.test" });
    const updatedProfile = await call(restricted, "PATCH", "/auth/me", 200, {
      firstName: "Nombre actualizado",
      displayName: "Perfil de prueba",
      phone: "+52 999 123 4567",
      avatarColor: "green"
    });
    expect(updatedProfile).toMatchObject({
      id: ownAccount.id,
      roleId: ownAccount.roleId,
      email,
      firstName: "Nombre actualizado",
      displayName: "Perfil de prueba",
      phone: "+52 999 123 4567",
      avatarColor: "green"
    });
    const privateProfile = await call(restricted, "GET", "/auth/me", 200);
    expect(privateProfile.phone).toBe(updatedProfile.phone);
    const managedUser = await call(admin, "GET", "/users/" + ownAccount.id, 200);
    expect(managedUser).not.toHaveProperty("phone");

    for (const { method, path } of operations) {
      const key = method + " " + path;
      const url = path.replace(/:\w+/g, () => randomUUID());
      await test.step(key, async () => {
        await call(anonymous, method, url, publicRoutes.get(key) ?? 401);
        // Auth operations use the authenticated user's own session, without role permissions.
        if (!publicRoutes.has(key) && !path.startsWith("/auth/")) {
          await call(restricted, method, url, 403);
        }
      });
    }
  } finally {
    await Promise.all([admin.dispose(), anonymous.dispose(), restricted.dispose()]);
  }
});
