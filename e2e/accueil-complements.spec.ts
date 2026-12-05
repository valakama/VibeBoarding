import { expect, test } from "@playwright/test";

import { loginAs, PERSONAS } from "./helpers/login";

test.describe("Accueil onboardé : compléments", () => {
  test("Michel voit son agenda, qui fait quoi, son buddy et parcourt le tutoriel du wiki", async ({
    page,
  }) => {
    await loginAs(page, PERSONAS.michel);
    await page.goto("/accueil");

    // 1. Agenda (4 événements + Google Calendar + lien)
    const agenda = page.getByRole("region", { name: "Agenda" });
    await expect(agenda.getByText("Google Calendar", { exact: true })).toBeVisible();
    await expect(agenda.getByText("Point d'équipe Produit")).toBeVisible();
    await expect(agenda.getByText("Formation sécurité et accès")).toBeVisible();
    await expect(agenda.getByText("1:1 avec Claire")).toBeVisible();
    await expect(agenda.getByText("Démo de sprint", { exact: true })).toBeVisible();
    await expect(
      agenda.getByRole("link", { name: "Ouvrir dans Google Calendar" }),
    ).toHaveAttribute("href", "/agenda");

    // 2. Qui fait quoi (arbre + Karim / Laura + lien /organigramme)
    const org = page.getByRole("region", { name: "Qui fait quoi" });
    await expect(org.getByText("Jeanne Morel")).toBeVisible();
    await expect(org.getByText("Michel Durand · toi")).toBeVisible();
    await expect(org.getByText("Accès, matériel")).toBeVisible();
    await expect(org.getByText("Karim Haddad").first()).toBeVisible();
    await expect(org.getByText("Congés, mutuelle")).toBeVisible();
    await expect(org.getByText("Laura Nguyen").first()).toBeVisible();
    await expect(org.getByRole("link", { name: "Voir tout l'organigramme" })).toHaveAttribute(
      "href",
      "/organigramme",
    );

    // 3. Ton buddy + référents de la semaine
    const buddy = page.getByRole("region", { name: "Ton buddy" });
    await expect(buddy.getByText("Ton buddy pour tout ce qui n'a pas de référent")).toBeVisible();
    await expect(buddy.getByText("Yanis Roux").first()).toBeVisible();
    await expect(buddy.getByText("Référents · Semaine 1")).toBeVisible();

    // 4. Tutoriel du wiki interne (3 étapes + dialogue 1/5 -> 5/5)
    const wiki = page.getByRole("region", {
      name: "Trouve l'info sans faire le tour des bureaux",
    });
    await expect(wiki.getByText("Sinon, demande à ton buddy")).toBeVisible();
    await wiki.getByRole("button", { name: /Lancer le tutoriel · 3 min/i }).click();

    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect(dialog.getByText("Étape 1/5")).toBeVisible();

    await dialog.getByRole("button", { name: "Suivant" }).click();
    await dialog.getByRole("button", { name: "Suivant" }).click();
    await dialog.getByRole("button", { name: "Suivant" }).click();
    await dialog.getByRole("button", { name: "Suivant" }).click();
    await expect(dialog.getByText("Étape 5/5")).toBeVisible();

    await dialog.getByRole("button", { name: "Terminer" }).click();
    await expect(dialog).toHaveCount(0);
  });
});
