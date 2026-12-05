import { expect, test } from "@playwright/test";

import { resetDb } from "./helpers/db";
import { loginAs, PERSONAS } from "./helpers/login";

test.beforeAll(() => {
  resetDb();
});

test.beforeEach(async ({ page }) => {
  await loginAs(page, PERSONAS.admin);
});

test("un e-mail de test apparaît dans la boîte de démo avec son aperçu", async ({ page }) => {
  await page.goto("/demo/emails");
  await expect(page.getByRole("heading", { name: "Boîte de réception de démo" })).toBeVisible();

  await page.getByRole("button", { name: "Envoyer un e-mail de test" }).click();

  const row = page.getByRole("list", { name: "E-mails" }).locator('a[aria-current="true"]');
  await expect(row).toContainText("E-mail de test VibeBoarding");
  await expect(row).toContainText("test@nebula.example");
  await expect(row).toContainText("Non envoyé (domaine réservé)");

  const preview = page.frameLocator('iframe[title="Aperçu : E-mail de test VibeBoarding"]');
  await expect(preview.getByRole("heading", { name: "Ceci est un e-mail de test" })).toBeVisible();
  const logo = preview.getByRole("img", { name: "Bado, la mascotte de VibeBoarding" });
  await expect(logo).toBeVisible();
  // Une image cassée reste « visible » : on vérifie qu'elle est vraiment chargée.
  await expect.poll(() => logo.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
});

test("un onboardé n'accède pas à la boîte de démo", async ({ page }) => {
  await loginAs(page, PERSONAS.onboardee);

  await page.goto("/demo/emails");

  await expect(page).not.toHaveURL(/\/demo\/emails/);
});
