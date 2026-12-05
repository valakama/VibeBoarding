import { expect, test } from "@playwright/test";

import { resetDb } from "./helpers/db";
import { loginAs, PERSONAS } from "./helpers/login";

test.describe("Notifications : la cloche (#24)", () => {
  test.beforeAll(() => {
    resetDb();
  });

  test("Michel voit ses non lues, en ouvre une, puis marque tout comme lu", async ({ page }) => {
    await loginAs(page, PERSONAS.michel);
    await expect(page).toHaveURL(/\/accueil$/);

    await page.getByRole("button", { name: "Notifications, 3 non lues" }).click();
    const panel = page.getByRole("dialog", { name: "Notifications" });
    await expect(panel.getByText("Mission en retard")).toBeVisible();
    await expect(panel.getByText("Bienvenue chez Nébula !")).toBeVisible();

    await panel.getByRole("button", { name: /Demain : point d'équipe Produit/ }).click();
    await expect(page).toHaveURL(/\/agenda$/);
    await expect(page.getByRole("button", { name: "Notifications, 2 non lues" })).toBeVisible();

    await page.getByRole("button", { name: "Notifications, 2 non lues" }).click();
    await page.getByRole("dialog", { name: "Notifications" }).getByRole("button", { name: "Tout marquer comme lu" }).click();
    await expect(page.getByRole("button", { name: "Notifications", exact: true })).toBeVisible();
  });

  test("la validation d'un livrable par Claire apparaît dans la cloche d'Inès", async ({ page }) => {
    await loginAs(page, PERSONAS.manager);
    await expect(page.getByRole("button", { name: /^Notifications, \d+ non lues?$/ })).toBeVisible();
    const ines = page.locator("#livrables").getByRole("listitem").filter({ hasText: "Inès Lambert" });
    await ines.getByRole("button", { name: "Valider" }).click();
    await expect(ines).toBeHidden();

    await loginAs(page, PERSONAS.ines);
    await page.getByRole("button", { name: /^Notifications/ }).click();
    const panel = page.getByRole("dialog", { name: "Notifications" });
    await expect(panel.getByText("Livrable validé")).toBeVisible();
    await expect(panel.getByText("Claire Petit a validé « Atelier roadmap avec les Sales ».")).toBeVisible();
  });

  test("la cloche est aussi dans la coquille admin", async ({ page }) => {
    await loginAs(page, PERSONAS.admin);
    await expect(page).toHaveURL(/\/admin$/);
    await page.getByRole("button", { name: /^Notifications/ }).click();
    await expect(page.getByRole("dialog", { name: "Notifications" })).toBeVisible();
  });
});
