import { expect, test } from "@playwright/test";

import { resetDb } from "./helpers/db";
import { loginAs, PERSONAS } from "./helpers/login";

test.describe("Relances et alertes de retard (#25)", () => {
  test.beforeAll(() => {
    resetDb();
  });

  test("Jeanne lance les relances : Amina est relancée, Claire alertée, puis plus rien le même jour", async ({ page }) => {
    await loginAs(page, PERSONAS.admin);
    await expect(page).toHaveURL(/\/admin$/);

    await page.getByRole("button", { name: "Lancer les relances" }).click();
    await expect(page.getByText(/^\d+ relances?, [1-9]\d* alertes? envoyées$/)).toBeVisible();

    await page.goto("/demo/emails");
    const inbox = page.getByRole("list", { name: "E-mails" });
    await expect(inbox.getByText(/^Amina, (\d+ missions t'attendent|une mission t'attend)$/)).toBeVisible();
    await expect(inbox.getByText(/^Amina Diallo : « .+ » en retard$/).first()).toBeVisible();

    await page.goto("/admin");
    await page.getByRole("button", { name: "Lancer les relances" }).click();
    await expect(page.getByText("Aucune relance à envoyer aujourd'hui")).toBeVisible();
  });
});
