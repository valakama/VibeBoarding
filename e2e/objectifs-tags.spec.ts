import { expect, test } from "@playwright/test";

import { resetDb } from "./helpers/db";
import { loginAs, PERSONAS } from "./helpers/login";

test.describe("Objectifs d'équipe et tags (manager)", () => {
  test.beforeAll(async () => {
    await resetDb();
  });

  test("Claire ajoute et modifie un objectif d'équipe et un tag, visibles sur le tableau de bord", async ({
    page,
  }) => {
    await loginAs(page, PERSONAS.manager);
    await page.goto("/manager/equipe");

    await expect(page.getByRole("heading", { name: "Mon équipe" })).toBeVisible();
    await expect(page.getByText("Livrer la v2 du tableau de bord")).toBeVisible();

    // 1. Refus de suppression d'un objectif rattaché à des missions
    await page
      .getByRole("button", { name: "Supprimer l'objectif Livrer la v2 du tableau de bord" })
      .click();
    await expect(page.getByRole("alert")).toContainText("Impossible de supprimer cet objectif");

    // 2. Ajout puis modification d'un objectif d'équipe
    await page.getByRole("button", { name: "Ajouter un objectif" }).click();
    await page.getByLabel("Intitulé de l'objectif").fill("Réduire le temps de build CI");
    await page.getByRole("button", { name: "Ajouter l'objectif" }).click();
    await expect(page.getByText("Réduire le temps de build CI")).toBeVisible();

    await page
      .getByRole("button", { name: "Modifier l'objectif Réduire le temps de build CI" })
      .click();
    await page.getByLabel("Intitulé de l'objectif").fill("Diviser par deux le temps de build CI");
    await page.getByRole("button", { name: "Enregistrer" }).click();
    await expect(page.getByText("Diviser par deux le temps de build CI")).toBeVisible();

    // 3. Ajout puis modification d'un tag de thème
    await page.getByRole("button", { name: "Ajouter un tag" }).click();
    await page.getByLabel("Libellé du tag").fill("Sécurité");
    await page.getByRole("radio", { name: "Alerte" }).click();
    await page.getByRole("button", { name: "Ajouter le tag" }).click();
    await expect(page.getByText("Sécurité", { exact: true })).toBeVisible();

    await page.getByRole("button", { name: "Modifier le tag Sécurité" }).click();
    await page.getByLabel("Libellé du tag").fill("Sécurité & Perf");
    await page.getByRole("button", { name: "Enregistrer" }).click();
    await expect(page.getByText("Sécurité & Perf", { exact: true })).toBeVisible();

    // 4. L'objectif ajouté apparaît dans le tableau de bord manager
    await page.goto("/manager");
    await expect(page.getByText("Diviser par deux le temps de build CI")).toBeVisible();
  });
});
