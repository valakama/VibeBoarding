import { expect, test } from "@playwright/test";

import { resetDb } from "./helpers/db";
import { loginAs, PERSONAS } from "./helpers/login";

test.describe("Fin de parcours : confettis et conseils (#23)", () => {
  test.beforeAll(() => {
    resetDb();
  });

  test("Thomas coche sa dernière mission, fête sa fin de parcours, puis retrouve son accueil", async ({ page }) => {
    await loginAs(page, PERSONAS.thomas);
    await expect(page).toHaveURL(/\/accueil$/);

    await page.getByRole("button", { name: "Marquer « Valider un composant avec le design system » comme terminée" }).click();

    await expect(page).toHaveURL(/\/bravo$/);
    await expect(page.getByRole("heading", { level: 1, name: "Tu es prêt !" })).toBeVisible();
    await expect(page.getByRole("list", { name: "Ton parcours en chiffres" })).toContainText("missions terminées");
    // Sans clé d'API : les trois conseils du repli.
    await expect(page.getByRole("list", { name: "Conseils pour la suite" }).getByRole("listitem")).toHaveCount(3);

    // La fête n'a lieu qu'une fois.
    await page.goto("/accueil");
    await expect(page.getByRole("heading", { level: 1, name: /Thomas/ })).toBeVisible();
    await page.waitForLoadState("networkidle");
    await expect(page).toHaveURL(/\/accueil$/);
  });
});
