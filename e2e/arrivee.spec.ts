import { expect, test } from "@playwright/test";

import { loginAs, PERSONAS } from "./helpers/login";

test("Paul se déconnecte depuis l'en-tête de /en-attente", async ({ page }) => {
  await loginAs(page, PERSONAS.paul);
  await expect(page).toHaveURL(/\/en-attente$/);

  await page.getByRole("banner").getByRole("button", { name: /Paul/ }).click();
  await page.getByRole("menuitem", { name: "Se déconnecter" }).click();

  await expect(page).toHaveURL(/\/connexion$/);
  await page.goto("/en-attente");
  await expect(page).toHaveURL(/\/connexion$/);
});
