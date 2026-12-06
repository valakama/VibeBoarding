import { expect, test } from "@playwright/test";

import { resetDb } from "./helpers/db";
import { loginAs, PERSONAS } from "./helpers/login";

test.describe("Remise à zéro de la démo depuis /demo/login (#115)", () => {
  test.beforeAll(() => {
    resetDb();
  });

  test("Claire valide le brouillon de Sofia, puis la démo est réinitialisée", async ({ page }) => {
    await loginAs(page, PERSONAS.manager);
    await expect(page).toHaveURL(/\/manager$/);

    // Une scène de démo qui modifie la base : Sofia quitte « avant l'arrivée »
    await page.getByRole("link", { name: "Brouillon à relire" }).first().click();
    await page.getByRole("button", { name: "Valider le parcours" }).click();
    await expect(page).toHaveURL(/\/manager$/, { timeout: 20_000 });

    await page.goto("/demo/login");
    const beforeArrival = page.getByRole("region", { name: "Onboardés avant l'arrivée" });
    await expect(beforeArrival.getByText("Sofia Martins")).toHaveCount(0);

    // Remise à zéro, après confirmation
    page.once("dialog", (dialog) => dialog.accept());
    await page.getByRole("button", { name: "Réinitialiser la démo" }).click();

    await expect(page).toHaveURL(/\/demo\/login\?reinitialise=1$/, { timeout: 30_000 });
    await expect(page.getByText("Démo réinitialisée : toutes les données sont revenues à leur état de départ.")).toBeVisible();
    await expect(beforeArrival.getByText("Sofia Martins")).toBeVisible();
  });
});
