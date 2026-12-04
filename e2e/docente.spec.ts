import AxeBuilder from "@axe-core/playwright";
import { test, expect } from "@playwright/test";

test("el docente entra y ve sus grupos", async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel("Usuario").fill("ana.docente");
  await page.getByLabel("Contraseña").fill("Demo1234!");
  await page.getByRole("button", { name: "Entrar" }).click();
  await expect(page.getByRole("heading", { name: "Mis grupos" })).toBeVisible();
  await expect(page.getByText("6.º A")).toBeVisible();
  await expect(page.getByText("6.º B")).toBeVisible();
});

test("sin sesión, /grupos vuelve al login", async ({ page }) => {
  await page.context().clearCookies();
  await page.goto("/grupos");
  await expect(page).toHaveURL(/\/login$/);
  await expect(page.getByLabel("Usuario")).toBeVisible();
});

test("el login no tiene violaciones graves de accesibilidad", async ({ page }) => {
  await page.goto("/login");
  const results = await new AxeBuilder({ page }).analyze();
  expect(
    results.violations.filter((v) => v.impact === "serious" || v.impact === "critical")
  ).toEqual([]);
});
