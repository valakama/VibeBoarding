import { expect, test } from "@playwright/test";
import postgres from "postgres";

import { resetDb } from "./helpers/db";
import { loginAs, PERSONAS } from "./helpers/login";

const DATABASE_URL =
  process.env.DATABASE_URL ?? "postgres://vibeboarding:vibeboarding@localhost:5432/vibeboarding";

test.describe("Parcours et détail de mission", () => {
  test.beforeAll(() => {
    resetDb();
  });

  test("Michel termine une mission à cocher, consulte une source et répond Pas utile", async ({
    page,
  }) => {
    await loginAs(page, PERSONAS.michel);
    await page.goto("/parcours");

    await expect(page.getByRole("heading", { level: 1, name: "Mon parcours" })).toBeVisible();
    await expect(page.getByText("33 %")).toBeVisible();

    await page.getByRole("link", { name: "Lire la charte d’architecture front-end" }).click();
    await expect(page).toHaveURL(/\/missions\/.+/, { timeout: 15000 });
    await expect(
      page.getByRole("heading", { level: 1, name: "Lire la charte d’architecture front-end" }),
    ).toBeVisible();

    await page.getByRole("button", { name: /Notion · Charte front/i }).click();
    await expect(page.getByText("Composants React en TypeScript strict")).toBeVisible();
    await page.keyboard.press("Escape");

    await page.getByRole("button", { name: "Marquer comme terminée" }).click();
    await expect(page.getByRole("button", { name: "Rouvrir" })).toBeVisible();

    await page.getByRole("button", { name: "Pas utile" }).click();
    await page.getByLabel(/Commentaire/i).fill("Trop dense pour la première semaine");
    await page.getByRole("button", { name: "Enregistrer mon retour" }).click();
    await expect(page.getByText("Merci pour ton retour !")).toBeVisible();
  });

  test("Michel dépose un livrable et notifie Claire en base", async ({ page }) => {
    await loginAs(page, PERSONAS.michel);
    await page.goto("/parcours");

    await page.getByRole("link", { name: "Corriger un premier ticket « good first issue »" }).click();
    await page.getByLabel(/Lien du livrable/i).fill("https://github.com/nebula/app/pull/42");
    await page.getByLabel(/Un mot pour ton manager/i).fill("PR prête pour relecture");
    await page.getByRole("button", { name: "Demander la validation" }).click();

    await expect(page.getByText("https://github.com/nebula/app/pull/42")).toBeVisible();
    await expect(page.getByText("À valider", { exact: true }).first()).toBeVisible();

    const sql = postgres(DATABASE_URL, { max: 1, onnotice: () => {} });
    try {
      const rows = await sql`
        select n.kind, n.title
        from notification n
        join "user" u on u.id = n.user_id
        where u.email = ${PERSONAS.manager}
          and n.kind = 'deliverable_submitted'
      `;
      expect(rows.length).toBeGreaterThanOrEqual(1);
    } finally {
      await sql.end({ timeout: 1 });
    }
  });
});
