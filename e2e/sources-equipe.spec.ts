import { expect, test } from "@playwright/test";

import { resetDb } from "./helpers/db";
import { loginAs, PERSONAS } from "./helpers/login";

test.describe("Sources propres à une équipe (manager)", () => {
  test.beforeAll(async () => {
    await resetDb();
  });

  test("Claire ajoute le canal #produit-front comme source de son équipe", async ({ page }) => {
    await loginAs(page, PERSONAS.manager);
    await page.goto("/manager/sources");

    await expect(page.getByRole("heading", { name: "Sources de l'équipe" })).toBeVisible();

    await page.getByRole("button", { name: "Ajouter une source" }).first().click();
    await expect(page.getByText("#produit-front")).toBeVisible();

    const row = page.locator("li", { hasText: "#produit-front" }).first();
    await row.getByRole("button", { name: "Ajouter" }).click();

    await expect(page.getByText("Choisir ce que l'IA lit dans #produit-front")).toBeVisible();
    await expect(page.getByText("Connecté")).toBeVisible();
  });
});
