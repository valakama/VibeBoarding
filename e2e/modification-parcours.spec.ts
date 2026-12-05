import { expect, test } from "@playwright/test";

import { resetDb } from "./helpers/db";
import { loginAs, PERSONAS } from "./helpers/login";

const ADDED_TITLE = "Déjeuner avec l'équipe Design";
const CHARTE = "Lire la charte d’architecture front-end";

/** Date ISO à `days` jours d'aujourd'hui. */
function isoInDays(days: number): string {
  return new Date(Date.now() + days * 86_400_000).toISOString().slice(0, 10);
}

test.describe("Modifier un parcours en cours (#28)", () => {
  test.beforeAll(() => {
    resetDb();
  });

  test("Claire ajoute une mission à Michel et décale une échéance ; Michel est prévenu", async ({ page }) => {
    await loginAs(page, PERSONAS.manager);
    await expect(page).toHaveURL(/\/manager$/);

    // Depuis la fiche de Michel
    await page.getByRole("link", { name: "Voir Michel Durand" }).click();
    await page.getByRole("link", { name: "Modifier le parcours" }).click();
    await expect(page).toHaveURL(/\/manager\/onboardes\/[^/]+\/modifier$/);
    await expect(page.getByRole("heading", { name: "Michel Durand" })).toBeVisible();

    // Une mission terminée n'est pas modifiable
    const done = page.getByRole("listitem", { name: "Mission : Configurer ton environnement de développement" });
    await expect(done).toContainText("Terminée");
    await expect(done.getByRole("button")).toHaveCount(0);

    // Décaler l'échéance d'une mission
    await page.getByRole("button", { name: `Modifier « ${CHARTE} »` }).click();
    await page.getByRole("listitem", { name: `Mission : ${CHARTE}` }).getByLabel("Échéance").fill(isoInDays(12));

    // Ajouter une mission à l'étape de cette mission
    const stage = page.getByRole("region").filter({ has: page.getByRole("listitem", { name: `Mission : ${CHARTE}` }) });
    await stage.getByRole("button", { name: /^Ajouter une mission à/ }).click();
    await stage.getByRole("listitem", { name: "Mission : Nouvelle mission" }).getByLabel("Titre de la mission").fill(ADDED_TITLE);

    // Enregistrer : retour sur la fiche avec le résumé
    await page.getByRole("button", { name: "Enregistrer les changements" }).click();
    await expect(page).toHaveURL(/\/manager\/onboardes\/[^/]+$/, { timeout: 20_000 });
    await expect(page.getByText(/Changements enregistrés : 1 mission ajoutée, 1 échéance décalée au/)).toBeVisible();

    // Michel reçoit la notification avec le résumé, et son accueil montre la nouvelle mission
    await loginAs(page, PERSONAS.michel);
    await expect(page).toHaveURL(/\/accueil$/);
    await page.getByRole("button", { name: /^Notifications/ }).click();
    const panel = page.getByRole("dialog", { name: "Notifications" });
    await expect(panel.getByText("Ton parcours a été modifié")).toBeVisible();
    await expect(panel.getByText(/1 mission ajoutée, 1 échéance décalée au/)).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByText(ADDED_TITLE).first()).toBeVisible();
  });
});
