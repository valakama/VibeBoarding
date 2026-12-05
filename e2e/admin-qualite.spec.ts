import { expect, test } from "@playwright/test";

import { loginAs, PERSONAS } from "./helpers/login";

test.describe("Vue globale admin : qualité du parcours (#32)", () => {
  test("Jeanne voit les 4 blocs qualité remplis et les commentaires sont anonymes", async ({
    page,
  }) => {
    await loginAs(page, PERSONAS.admin);
    await expect(page).toHaveURL(/\/admin$/);

    await expect(page.getByRole("heading", { name: "Temps moyen par période" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Satisfaction des onboardés" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Missions problématiques" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Charge des référents" })).toBeVisible();

    const problemsList = page.getByRole("list", { name: "Missions problématiques" });
    await expect(problemsList).toBeVisible();
    await expect(problemsList).not.toContainText("Michel Durand");
    await expect(problemsList).not.toContainText("Amina Diallo");
    await expect(problemsList).not.toContainText("Inès Lambert");
    await expect(problemsList).not.toContainText("Thomas Girard");

    await expect(page.getByRole("list", { name: "Charge des référents" })).toBeVisible();
  });
});
