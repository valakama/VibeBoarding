import { expect, test } from "@playwright/test";

import { loginAs, PERSONAS } from "./helpers/login";

// Lecture seule : aucune donnée modifiée, pas de resetDb().
test.describe("Vue globale admin (#22)", () => {
  test("Jeanne voit les indicateurs, les graphiques, et la période change les chiffres", async ({ page }) => {
    await loginAs(page, PERSONAS.admin);
    await expect(page).toHaveURL(/\/admin$/);
    await expect(page.getByRole("heading", { name: "Vue globale des onboardings" })).toBeVisible();

    const kpis = page.getByRole("region", { name: "Indicateurs globaux" });
    for (const label of ["Onboardings en cours", "Avancement moyen", "Missions en retard", "Délai moyen d'autonomie"]) {
      await expect(kpis.getByText(label)).toBeVisible();
    }
    await expect(kpis.getByText(/^dans \d+ équipes?$/)).toBeVisible();

    for (const title of ["Avancement par équipe", "Arrivées par mois", "Statut des onboardings", "Statut des missions"]) {
      await expect(page.getByRole("heading", { name: title })).toBeVisible();
    }
    await expect(page.getByRole("list", { name: /^Avancement moyen par équipe : / })).toBeVisible();
    await expect(page.getByText(/a besoin de soutien/).first()).toBeVisible();
    await expect(page.getByRole("img", { name: /^Arrivées par mois : / })).toBeVisible();
    await expect(page.getByRole("img", { name: /^Onboardings en cours : / })).toBeVisible();
    await expect(page.getByRole("row", { name: /Amina Diallo/ })).toBeVisible();

    const missions = kpis.getByText(/^sur \d+ missions$/);
    const quarter = await missions.textContent();
    await page.getByLabel("Période").selectOption({ label: "Cette année" });
    await expect(page).toHaveURL(/periode=annee/);
    await expect(missions).not.toHaveText(quarter!);
  });

  test("un manager n'accède pas à la vue globale", async ({ page }) => {
    await loginAs(page, PERSONAS.manager);
    await page.goto("/admin");
    await expect(page).toHaveURL(/\/manager$/);
  });
});
