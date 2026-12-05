import { expect, test } from "@playwright/test";

import { resetDb } from "./helpers/db";
import { loginAs, PERSONAS } from "./helpers/login";

test.describe("Suivi manager : livrables à valider, retards, retours (#21)", () => {
  test.beforeAll(() => {
    resetDb();
  });

  test("Claire valide le livrable d'Inès, renvoie celui d'Amina et relance Amina", async ({ page }) => {
    await loginAs(page, PERSONAS.manager);
    await expect(page).toHaveURL(/\/manager$/);

    const pending = page.locator("#livrables");
    const ines = pending.getByRole("listitem").filter({ hasText: "Inès Lambert" });
    await expect(ines).toContainText("Atelier roadmap avec les Sales");
    await expect(ines.getByRole("link", { name: "Voir le livrable" })).toBeVisible();

    // Validation du livrable d'Inès
    await ines.getByRole("button", { name: "Valider" }).click();
    await expect(page.getByText("Livrable validé")).toBeVisible();
    await expect(ines).toBeHidden();

    // Renvoi du livrable d'Amina, avec un commentaire obligatoire
    const amina = pending.getByRole("listitem").filter({ hasText: "Amina Diallo" });
    await amina.getByRole("button", { name: "Renvoyer" }).click();
    await amina.getByRole("button", { name: "Envoyer le retour" }).click();
    await expect(amina.getByRole("alert")).toHaveText("Explique ce qu'il faut reprendre.");
    await amina.getByLabel("Ce qu'il faut reprendre").fill("Ajoute le lien de la PR et une capture.");
    await amina.getByRole("button", { name: "Envoyer le retour" }).click();
    await expect(page.getByText("Livrable renvoyé")).toBeVisible();
    await expect(amina).toBeHidden();

    // Relance d'Amina pour sa mission la plus en retard
    const late = page.locator("#retards");
    const atelier = late.getByRole("listitem").filter({ hasText: "Amina Diallo · mission d'équipe" });
    await expect(atelier).toContainText("Atelier roadmap avec les Sales");
    await expect(atelier).toContainText("+5 j");
    await atelier.getByRole("button", { name: "Relancer" }).click();
    await expect(page.getByText("Relance envoyée")).toBeVisible();

    // Les deux e-mails à Amina sont dans la boîte de démo
    await page.goto("/demo/emails");
    const inbox = page.getByRole("list", { name: "E-mails" });
    await expect(
      inbox.getByText("Claire Petit te demande de reprendre « Corriger un premier ticket « good first issue » »"),
    ).toBeVisible();
    await expect(inbox.getByText("Un coup de pouce pour « Atelier roadmap avec les Sales »")).toBeVisible();
  });
});
