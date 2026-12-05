import { expect, test } from "@playwright/test";

import { resetDb } from "./helpers/db";
import { loginAs, PERSONAS } from "./helpers/login";

test.describe("Créer un compte onboardé et envoyer l'invitation (#13)", () => {
  test.beforeAll(() => {
    resetDb();
  });

  test("Claire crée Camille Laurent avec un CV, l'e-mail part et un doublon est refusé", async ({
    page,
  }) => {
    await loginAs(page, PERSONAS.manager);
    await expect(page).toHaveURL(/\/manager$/);

    await page.getByRole("button", { name: "Créer un compte onboardé" }).click();
    await expect(page.getByRole("heading", { name: "Créer un compte onboardé" })).toBeVisible();

    await page.getByLabel("Prénom").fill("Camille");
    await page.getByLabel("Nom").fill("Laurent");
    await page.getByLabel("E-mail professionnel").fill("camille.laurent@nebula.example");
    await page.getByLabel("Poste").fill("Développeuse full-stack");
    await page.getByLabel("Date d'arrivée").fill("2026-12-08");

    await page.locator("#onboardee-cv").setInputFiles({
      name: "cv-camille.pdf",
      mimeType: "application/pdf",
      buffer: Buffer.from("%PDF-1.4\n% Fake PDF for E2E\n"),
    });

    await page.getByRole("button", { name: "Créer et envoyer l'invitation" }).click();
    await expect(page.getByRole("heading", { name: "Créer un compte onboardé" })).toBeHidden();

    // Vérifie que l'e-mail d'invitation est bien dans /demo/emails
    await page.goto("/demo/emails");
    await expect(page.getByText("camille.laurent@nebula.example")).toBeVisible();
    await expect(
      page.getByText("Claire t'invite à démarrer ton intégration chez Nébula"),
    ).toBeVisible();

    // Vérifie le refus d'un doublon d'e-mail
    await page.goto("/manager");
    await page.getByRole("button", { name: "Créer un compte onboardé" }).click();
    await page.getByLabel("Prénom").fill("Camille");
    await page.getByLabel("Nom").fill("Doublon");
    await page.getByLabel("E-mail professionnel").fill("camille.laurent@nebula.example");
    await page.getByLabel("Poste").fill("Développeuse");
    await page.getByLabel("Date d'arrivée").fill("2026-12-08");
    await page.getByRole("button", { name: "Créer et envoyer l'invitation" }).click();
    await expect(page.getByRole("alert")).toContainText("existe déjà");

    // Vérifie que Camille peut se connecter via /demo/login et arrive sur /profil
    await loginAs(page, "camille.laurent@nebula.example");
    await expect(page).toHaveURL(/\/profil$/);
  });
});
