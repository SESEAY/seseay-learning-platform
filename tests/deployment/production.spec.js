import { expect, test } from "@playwright/test";

test("el despliegue sirve la SPA y conserva la sesión segura detrás de Caddy", async ({ page }) => {
  const health = await page.request.get("/health");
  await expect(health).toBeOK();
  expect(await health.json()).toMatchObject({ status: "ok", service: "integrity-learning-api" });

  const anonymous = await page.request.get("/api/auth/me");
  expect(anonymous.status()).toBe(401);

  await page.goto("/admin/settings");
  await expect(page).toHaveURL("https://localhost/login");
  await page.getByLabel("Correo electrónico").fill(process.env.INITIAL_ADMIN_EMAIL);
  await page.getByLabel("Contraseña", { exact: true }).fill(process.env.INITIAL_ADMIN_PASSWORD);
  const loginResponse = page.waitForResponse(response =>
    new URL(response.url()).pathname === "/api/auth/login" && response.request().method() === "POST"
  );
  await page.getByRole("button", { name: "Iniciar sesión", exact: true }).click();
  expect((await loginResponse).status(), "POST /api/auth/login").toBe(200);
  await expect(page).toHaveURL("https://localhost/admin");

  const sessionCookie = (await page.context().cookies()).find(cookie => cookie.name === "integrity_token");
  expect(sessionCookie).toMatchObject({ secure: true, httpOnly: true });
  await page.goto("/admin/settings");
  await page.reload();
  await expect(page).toHaveURL("https://localhost/admin/settings");
  await expect(page.getByRole("tab", { name: "Identidad visual", exact: true })).toBeVisible();

  const session = await page.request.get("/api/auth/me");
  await expect(session).toBeOK();
  expect((await session.json()).user.email).toBe(process.env.INITIAL_ADMIN_EMAIL);
});
