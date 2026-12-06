import { expect, test } from "@playwright/test";
import path from "node:path";

import { resetDb } from "./helpers/db";
import { loginAs, PERSONAS } from "./helpers/login";

const ERROR_CSV = path.join(process.cwd(), "e2e/fixtures/organigramme-erreur-manager.csv");

test.describe("Organigramme : page complète, import CSV et édition (#27)", () => {
  test.beforeAll(() => {
    resetDb();
  });

  test("Jeanne voit l'erreur CSV, modifie une personne et Michel cherche 'accès'", async ({
    page,
  }) => {
    await loginAs(page, PERSONAS.admin);
    await page.goto("/admin/organigramme");
    await expect(page.getByRole("heading", { name: "Organigramme", exact: true })).toBeVisible();

    // 1. Import CSV avec erreur « Manager introuvable » avant import
    await page.locator("#org-csv-input").setInputFiles(ERROR_CSV);
    await expect(page.getByText("Manager introuvable")).toBeVisible();
    await expect(page.getByRole("button", { name: /Importer \(/ })).toBeDisabled();

    // 2. Modifier un membre dans le tableau
    await page.getByLabel("Filtrer les personnes").fill("Karim Haddad");
    await page.getByRole("button", { name: "Modifier Karim Haddad" }).click();
    await page.getByLabel("Poste").fill("Directeur IT & Ops");
    await page.getByRole("button", { name: "Enregistrer" }).click();
    await expect(page.getByText("Directeur IT & Ops")).toBeVisible();

    // 3. Michel consulte /organigramme et trouve Karim en cherchant « accès »
    await loginAs(page, PERSONAS.michel);
    await page.goto("/organigramme");
    await page.getByLabel("Rechercher dans l'organigramme").fill("accès");
    await expect(page.getByText("Karim Haddad")).toBeVisible();
    await expect(page.getByText("Directeur IT & Ops")).toBeVisible();
  });

  test("Michel ouvre la fiche de Claire Petit et lit sa bio (#121)", async ({ page }) => {
    await loginAs(page, PERSONAS.michel);
    await page.goto("/organigramme");
    await page.getByRole("button", { name: /^Claire Petit/ }).click();

    const dialog = page.getByRole("dialog");
    await expect(dialog.getByRole("heading", { name: "Claire Petit" })).toBeVisible();
    await expect(dialog.getByText(/depuis la création de Nébula/)).toBeVisible();
  });
});
