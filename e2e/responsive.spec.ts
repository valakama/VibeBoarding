import { expect, test, type Page } from "@playwright/test";

import { resetDb } from "./helpers/db";
import { loginAs, PERSONAS } from "./helpers/login";

const MOBILE = { width: 375, height: 667 };

/** La page ne défile pas horizontalement : rien ne déborde à droite de l'écran. */
async function expectNoHorizontalScroll(page: Page) {
  await expect
    .poll(() => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth))
    .toBeLessThanOrEqual(0);
}

test.describe("Responsive : aucune vue ne déborde sur mobile (#99)", () => {
  test.beforeAll(() => {
    // Lecture seule, mais le brouillon de Sofia doit être à relire (d'autres specs le valident).
    resetDb();
  });

  test("connexion de démo, accueil, brouillon et modification d'un parcours tiennent dans 375 px", async ({ page }) => {
    // Les liens se lisent en desktop, où le tableau « Mes onboardés » est entièrement visible
    await loginAs(page, PERSONAS.manager);
    await expect(page).toHaveURL(/\/manager$/);
    const draftHref = await page.getByRole("link", { name: "Brouillon à relire" }).first().getAttribute("href");
    const ficheHref = await page.getByRole("link", { name: "Voir Michel Durand" }).getAttribute("href");

    await page.setViewportSize(MOBILE);

    await page.goto(`${draftHref}`);
    await expect(page.getByRole("heading", { name: "Sofia Martins" })).toBeVisible();
    await expectNoHorizontalScroll(page);

    await page.goto(`${ficheHref}/modifier`);
    await expect(page.getByRole("heading", { name: "Michel Durand" })).toBeVisible();
    await expectNoHorizontalScroll(page);

    await page.goto("/demo/login");
    await expect(page.getByRole("link", { name: /Jeanne Morel/ }).first()).toBeVisible();
    await expectNoHorizontalScroll(page);

    await loginAs(page, PERSONAS.michel);
    await expect(page).toHaveURL(/\/accueil$/);
    await expect(page.getByRole("group", { name: "Filtrer les missions" })).toBeVisible();
    await expectNoHorizontalScroll(page);

    // Plus petit format courant : les filtres des missions tiennent encore
    await page.setViewportSize({ width: 320, height: 640 });
    await expectNoHorizontalScroll(page);
  });
});
