import { expect, test } from "@playwright/test";

test("el acceso permite reintentar con teclado tras perder la conexión", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.route("**/api/auth/login", async route => {
    if (route.request().method() !== "POST") return route.continue();
    await route.abort("internetdisconnected");
  });
  await page.goto("/login");
  const email = page.getByLabel("Correo electrónico");
  const password = page.getByLabel("Contraseña", { exact: true });
  const submit = page.getByRole("button", { name: "Iniciar sesión", exact: true });
  await email.fill("participant@example.test");
  await password.fill("RegressionStudent!123");
  await password.press("Tab");
  // The visibility toggle sits between the password field and submit.
  for (let tab = 0; tab < 4 && !(await submit.evaluate(button => button === document.activeElement)); tab++) {
    await page.keyboard.press("Tab");
  }
  await expect(submit).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByText(/No fue posible conectar con la plataforma/)).toBeVisible();
  await expect(submit).toBeEnabled();
  await expect(email).toHaveValue("participant@example.test");
  await expect(password).toHaveValue("RegressionStudent!123");

  await page.unroute("**/api/auth/login");
  await page.route("**/api/auth/login", async route => {
    if (route.request().method() !== "POST") return route.continue();
    await route.fulfill({
      status: 503,
      json: { error: "Servicio temporalmente no disponible" }
    });
  });
  await submit.press("Enter");
  await expect(page.getByText("Servicio temporalmente no disponible")).toBeVisible();
  await expect(submit).toBeEnabled();
  await expect(page).toHaveURL(/\/login$/);
});
