import { expect, test } from "@playwright/test";

import { resetDb } from "./helpers/db";
import { loginAs, PERSONAS } from "./helpers/login";

test.describe("Accueil onboardé", () => {
  test.beforeAll(async () => {
    await resetDb();
  });

  test("Michel voit ses chiffres, filtre ses missions, coche une mission et parcourt la visite guidée", async ({
    page,
  }) => {
    await loginAs(page, PERSONAS.michel);
    await page.goto("/accueil");

    await expect(page.getByText("Jour 4 de ton intégration chez Nébula")).toBeVisible();
    await expect(page.getByRole("heading", { level: 1, name: "Bonjour Michel" })).toBeVisible();
    await expect(page.getByText("33 %")).toBeVisible();
    await expect(page.getByText("2 missions terminées sur 6")).toBeVisible();
    await expect(page.getByText("En cours · 2 missions sur 4")).toBeVisible();
    await expect(page.getByText("Prochaine mission recommandée")).toBeVisible();

    // Filtre Équipe
    const missionsSection = page.getByRole("region", { name: "Tes premières missions" });
    await missionsSection.getByRole("button", { name: "Équipe", exact: true }).click();
    await expect(
      missionsSection.getByRole("link", { name: "Corriger un premier ticket « good first issue »" }),
    ).toBeVisible();
    await expect(
      missionsSection.getByRole("link", { name: "Lire la charte d’architecture front-end" }),
    ).toHaveCount(0);

    await missionsSection.getByRole("button", { name: "Toutes", exact: true }).click();

    // Cocher une mission self met à jour le pourcentage et affiche le toast
    await page
      .getByRole("button", {
        name: "Marquer « Lire la charte d’architecture front-end » comme terminée",
      })
      .click();
    await expect(page.getByText("Bien joué ! Dis-nous si c'était utile")).toBeVisible();
    await expect(page.getByText("50 %")).toBeVisible();
    await expect(page.getByText("3 missions terminées sur 6")).toBeVisible();

    // Visite guidée via le bouton dédié
    await page.getByRole("button", { name: "Revoir la visite guidée" }).click();
    const dialog = page.getByRole("dialog", { name: "Visite guidée" });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByText("Visite guidée · 1/4")).toBeVisible();

    await dialog.getByRole("button", { name: "Suivant" }).click();

    // Étape 2 : la carte Missions est à l'écran, entourée, et la bulle est collée à elle
    await expect(dialog.getByText("Tes missions")).toBeVisible();
    const missionsCard = page.locator('[data-tour="missions"]');
    await expect(missionsCard).toHaveAttribute("data-tour-active", "true");
    await expect(missionsCard).toBeInViewport();
    await expect(dialog).toBeInViewport();
    await expect
      .poll(async () => {
        const card = await missionsCard.boundingBox();
        const bubble = await dialog.boundingBox();
        if (!card || !bubble) return Number.POSITIVE_INFINITY;
        return Math.abs(card.y - (bubble.y + bubble.height));
      })
      .toBeLessThan(40);

    await dialog.getByRole("button", { name: "Suivant" }).click();
    await dialog.getByRole("button", { name: "Suivant" }).click();
    await expect(dialog.getByText("Visite guidée · 4/4")).toBeVisible();

    await dialog.getByRole("button", { name: "C'est parti" }).click();
    await expect(dialog).toHaveCount(0);
    await expect(page.locator("[data-tour-active]")).toHaveCount(0);
  });

  test("Sofia (brouillon) est redirigée vers /en-attente depuis /accueil", async ({ page }) => {
    await loginAs(page, PERSONAS.sofia);
    await page.goto("/accueil");
    await expect(page).toHaveURL(/\/en-attente$/);
  });
});
