import { expect, test } from "@playwright/test";

import { loginAs, PERSONAS } from "./helpers/login";

test.describe("Connexion de démo : page d'arrivée de chaque persona", () => {
  const arrivals = [
    [PERSONAS.manager, "/manager"],
    [PERSONAS.admin, "/admin"],
    [PERSONAS.michel, "/accueil"],
    [PERSONAS.nina, "/profil"],
    [PERSONAS.paul, "/en-attente"],
    [PERSONAS.sofia, "/en-attente"],
  ] as const;

  for (const [email, path] of arrivals) {
    test(`${email} arrive sur ${path}`, async ({ page }) => {
      await loginAs(page, email);
      await expect(page).toHaveURL(new RegExp(`${path}$`));
    });
  }

  test("« / » renvoie un utilisateur connecté vers sa page d'arrivée", async ({ page }) => {
    await loginAs(page, PERSONAS.michel);
    await page.goto("/");
    await expect(page).toHaveURL(/\/accueil$/);
  });

  test("la déconnexion ferme la session", async ({ page }) => {
    await loginAs(page, PERSONAS.michel);
    await expect(page).toHaveURL(/\/accueil$/);

    // GET ne déconnecte plus (#74) : 405, et la session reste ouverte.
    const get = await page.request.get("/deconnexion", { maxRedirects: 0 });
    expect(get.status()).toBe(405);
    await page.goto("/accueil");
    await expect(page).toHaveURL(/\/accueil$/);

    await page.getByRole("button", { name: /Michel Durand/ }).click();
    await page.getByRole("menuitem", { name: "Se déconnecter" }).click();
    await expect(page).toHaveURL(/\/connexion$/);
    await page.goto("/accueil");
    await expect(page).toHaveURL(/\/connexion$/);
  });
});

test.describe("Sans session", () => {
  test("une page protégée renvoie vers /connexion", async ({ page }) => {
    await page.goto("/accueil");
    await expect(page).toHaveURL(/\/connexion$/);
    await page.goto("/manager");
    await expect(page).toHaveURL(/\/connexion$/);
  });

  test("/connexion reprend la planche et son bouton démo mène au sélecteur de personnages", async ({ page }) => {
    await page.goto("/connexion");
    await expect(page.getByRole("heading", { name: "Bienvenue chez Nébula" })).toBeVisible();
    await expect(page.getByText("Ton arrivée,")).toBeVisible();
    await expect(page.getByText(/Pas d'inscription libre/)).toBeVisible();

    await page.getByRole("link", { name: /Mode démo/ }).click();
    await expect(page).toHaveURL(/\/demo\/login$/);
    await expect(page.getByRole("heading", { name: "Choisis un personnage" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Personnages clés de la démo" })).toBeVisible();
    await expect(page.getByRole("region", { name: "Managers" }).getByRole("link", { name: /Claire Petit/ })).toBeVisible();
  });

  test("un e-mail inconnu revient au sélecteur", async ({ page }) => {
    await loginAs(page, "personne@nebula.example");
    await expect(page).toHaveURL(/\/demo\/login\?inconnu=/);
  });
});
