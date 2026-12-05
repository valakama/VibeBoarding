import { expect, test, type Locator } from "@playwright/test";

import { resetDb } from "./helpers/db";
import { loginAs, PERSONAS } from "./helpers/login";

/** Marc Leroy, manager Sales : absent de `PERSONAS`. */
const MARC = "marc.leroy@nebula.example";

const EDITED_TITLE = "Lire le plan de test de la v2 et ses zones à risque";
const ADDED_TITLE = "Rencontrer l'équipe support";

/** Choisit l'option dont le libellé commence par `name` (les libellés portent le poste en suffixe). */
async function selectByName(select: Locator, name: string) {
  const label = await select.locator("option", { hasText: name }).first().textContent();
  await select.selectOption({ label: label ?? name });
}

test.describe("Relecture et validation du brouillon par le manager (#16)", () => {
  test.beforeAll(() => {
    resetDb();
  });

  test("Claire relit et valide le brouillon de Sofia ; Marc n'y a pas accès", async ({ page }) => {
    await loginAs(page, PERSONAS.manager);
    await expect(page).toHaveURL(/\/manager$/);

    // Ouverture du brouillon depuis le tableau de bord
    await page.getByRole("link", { name: "Brouillon à relire" }).first().click();
    await expect(page).toHaveURL(/\/manager\/onboardes\/[^/]+\/brouillon$/);
    const draftUrl = page.url();
    await expect(page.getByRole("heading", { name: "Sofia Martins" })).toBeVisible();

    // Modifier une mission : titre et référent
    await page.getByRole("button", { name: "Modifier « Lire le plan de test de la v2 »" }).click();
    await page.getByLabel("Titre de la mission").fill(EDITED_TITLE);
    await selectByName(page.getByLabel("Référent"), "Élodie Garnier");
    await page.getByRole("button", { name: `Modifier « ${EDITED_TITLE} »` }).click();
    await expect(page.getByRole("listitem", { name: `Mission : ${EDITED_TITLE}` })).toContainText("Référent : Élodie Garnier");

    // Supprimer une mission
    await page.getByRole("button", { name: "Supprimer « Atelier roadmap avec les Sales »" }).click();
    await expect(page.getByRole("listitem", { name: "Mission : Atelier roadmap avec les Sales" })).toHaveCount(0);

    // Ajouter une mission (le formulaire s'ouvre déplié)
    await page.getByRole("button", { name: /^Ajouter une mission à/ }).first().click();
    await page
      .getByRole("listitem", { name: "Mission : Nouvelle mission" })
      .getByLabel("Titre de la mission")
      .fill(ADDED_TITLE);
    await expect(page.getByRole("listitem", { name: `Mission : ${ADDED_TITLE}` })).toBeVisible();

    // Validation : retour au tableau de bord avec le toast
    // La validation enregistre, puis envoie 6 e-mails : plus long qu'une navigation
    await page.getByRole("button", { name: "Valider le parcours" }).click();
    await expect(page).toHaveURL(/\/manager$/, { timeout: 20_000 });
    await expect(page.getByText("Parcours validé : Sofia")).toBeVisible();

    // Le brouillon n'est plus à relire
    await page.goto(draftUrl);
    await expect(page.getByText("Pas de brouillon à relire pour Sofia Martins")).toBeVisible();

    // E-mails à Sofia et au nouveau référent
    await page.goto("/demo/emails");
    const inbox = page.getByRole("list", { name: "E-mails" });
    await expect(inbox.getByText("Ton parcours est prêt").first()).toBeVisible();
    await expect(
      inbox.getByText(`Tu es référent de Sofia pour la mission « ${EDITED_TITLE} »`).first(),
    ).toBeVisible();

    // Sofia, désormais active, arrive sur son accueil
    await loginAs(page, PERSONAS.sofia);
    await expect(page).toHaveURL(/\/accueil$/);

    // Un autre manager ne peut pas ouvrir ce brouillon
    await loginAs(page, MARC);
    await expect(page).toHaveURL(/\/manager$/);
    await page.goto(draftUrl);
    await expect(page.getByRole("heading", { name: "Cette page s'est perdue en route" })).toBeVisible();
  });
});
