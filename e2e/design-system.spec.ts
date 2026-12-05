import { expect, test } from "@playwright/test";

import { loginAs, PERSONAS } from "./helpers/login";

// Ticket #7 : design system. Lecture seule : pas de resetDb().
test.beforeEach(async ({ page }) => {
  await loginAs(page, PERSONAS.onboardee);
});

test("/design présente le catalogue des composants", async ({ page }) => {
  await page.goto("/design");
  await expect(page.getByRole("heading", { level: 1, name: "Design system" })).toBeVisible();
  for (const section of ["PageHeader", "StatusPill", "StageStepper", "KpiTile", "PersonCard", "EmptyState", "Bado"]) {
    await expect(page.getByRole("heading", { level: 2, name: section })).toBeVisible();
  }
});

test("le cookie vb-palette pose data-palette sur <html>", async ({ page, context, baseURL }) => {
  await context.addCookies([{ name: "vb-palette", value: "lilas", url: baseURL ?? "http://localhost:3000" }]);
  await page.goto("/design");
  await expect(page.locator("html")).toHaveAttribute("data-palette", "lilas");
  await expect(page.getByRole("radio", { name: /Lilas et aubergine/ })).toBeChecked();
});

test("le sélecteur de /design change la palette de toute l'app", async ({ page, context }) => {
  await page.goto("/design");
  const background = () => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  const before = await background();
  // Le bouton radio est masqué visuellement (sr-only) et suit data-palette : on clique puis on vérifie l'état.
  await page.getByRole("radio", { name: /Pierre et signal/ }).click({ force: true });
  await expect(page.getByRole("radio", { name: /Pierre et signal/ })).toBeChecked();
  await expect(page.locator("html")).toHaveAttribute("data-palette", "pierre");
  expect(await background()).not.toBe(before);
  const cookies = await context.cookies();
  expect(cookies.find((cookie) => cookie.name === "vb-palette")?.value).toBe("pierre");
});

test("une URL inconnue affiche la 404 avec Bado perdu", async ({ page }) => {
  const response = await page.goto("/cette-page-n-existe-pas");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("img", { name: /Bado/ })).toHaveAttribute("src", /bado-lost\.svg/);
  await expect(page.getByRole("link", { name: "Retour à l'accueil" })).toHaveAttribute("href", "/");
});
