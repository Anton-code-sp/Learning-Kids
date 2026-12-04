import AxeBuilder from "@axe-core/playwright";
import { test, expect } from "@playwright/test";

test("el alumno entra, ve su proyecto y el manifest es instalable", async ({ page }) => {
  await page.goto("/alumno/login");
  await page.getByLabel("Usuario").fill("alumno.6a");
  await page.getByLabel("Contraseña").fill("Demo1234!");
  await page.getByRole("button", { name: "Entrar" }).click();
  await expect(page.getByRole("heading", { name: "Fotosíntesis" })).toBeVisible();

  const manifest = await page.evaluate(async () => {
    const link = document.querySelector('link[rel="manifest"]');
    if (!link) return null;
    const response = await fetch((link as HTMLLinkElement).href);
    return response.json();
  });

  expect(manifest).toMatchObject({ start_url: "/alumno/", scope: "/alumno/" });
});

test("el alumno de 6.º B no ve el proyecto de 6.º A", async ({ page }) => {
  await page.goto("/alumno/login");
  await page.getByLabel("Usuario").fill("alumno.6b");
  await page.getByLabel("Contraseña").fill("Demo1234!");
  await page.getByRole("button", { name: "Entrar" }).click();
  await expect(page.getByRole("heading", { name: "El ciclo del agua" })).toBeVisible();
  await expect(page.getByText(/Fotosíntesis/i)).toHaveCount(0);
});

test("muestra el aviso cuando no hay conexión", async ({ page, context }) => {
  await page.goto("/alumno/login");
  await context.setOffline(true);
  await page.evaluate(() => window.dispatchEvent(new Event("offline")));
  await expect(page.getByText("Sin conexión. Revisa tu internet.")).toBeVisible();
});

test("el login del alumno no tiene violaciones graves", async ({ page }) => {
  await page.goto("/alumno/login");
  const results = await new AxeBuilder({ page }).analyze();
  expect(
    results.violations.filter((v) => v.impact === "serious" || v.impact === "critical")
  ).toEqual([]);
});
