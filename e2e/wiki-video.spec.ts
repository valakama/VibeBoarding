import { expect, test } from "@playwright/test";

import { loginAs, PERSONAS } from "./helpers/login";

// Lecture seule : aucune donnée modifiée, pas de resetDb().
test("Michel ouvre la vidéo « Bienvenue chez Nébula » dans le wiki (#98)", async ({ page }) => {
  await loginAs(page, PERSONAS.michel);
  await expect(page).toHaveURL(/\/accueil$/);

  await page.goto("/wiki");
  await page.getByRole("button", { name: /Bienvenue chez Nébula en 2 minutes.*vidéo/ }).click();

  const reader = page.getByRole("article");
  await expect(reader.getByRole("heading", { name: "Bienvenue chez Nébula en 2 minutes" })).toBeVisible();
  const video = reader.getByLabel("Bienvenue chez Nébula en 2 minutes");
  await expect(video).toBeVisible();
  await expect(video).toHaveAttribute("controls", "");
  await expect.poll(() => video.evaluate((el: HTMLVideoElement) => el.duration)).toBeGreaterThan(0);
});
