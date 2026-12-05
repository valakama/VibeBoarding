import { expect, test } from "@playwright/test";

import { loginAs, PERSONAS } from "./helpers/login";

test.beforeEach(async ({ page }) => {
  await loginAs(page, PERSONAS.onboardee);
});

test("la route /health répond", async ({ request }) => {
  const res = await request.get("/health");
  expect(res.ok()).toBe(true);
});

test("la page d'accueil s'affiche", async ({ page }) => {
  const res = await page.goto("/");
  expect(res?.ok()).toBe(true);
  await expect(page.locator("body")).toBeVisible();
});
