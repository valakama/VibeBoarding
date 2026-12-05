import { expect, test } from "@playwright/test";
import postgres from "postgres";

import { loginAs, PERSONAS } from "./helpers/login";

const DATABASE_URL =
  process.env.DATABASE_URL ?? "postgres://vibeboarding:vibeboarding@localhost:5432/vibeboarding";

// Lecture seule : aucune donnée modifiée, pas de resetDb().
// Les rendez-vous du seed tombent 1 à 5 jours ouvrés après le seed : on ouvre la semaine du premier.
let eventWeek: string;

test.describe("Pages Wiki et Agenda (#37)", () => {
  test.beforeAll(async () => {
    const sql = postgres(DATABASE_URL, { max: 1, onnotice: () => {} });
    try {
      const [row] = await sql<{ day: string }[]>`
        select to_char(starts_at at time zone 'Europe/Paris', 'YYYY-MM-DD') as day
        from calendar_event where title = 'Point d''équipe Produit'
      `;
      eventWeek = row.day;
    } finally {
      await sql.end({ timeout: 1 });
    }
  });

  test("Michel lit la « Charte front » dans le wiki et voit sa semaine dans l'agenda", async ({ page }) => {
    await loginAs(page, PERSONAS.michel);
    await expect(page).toHaveURL(/\/accueil$/);

    await page.getByRole("link", { name: "Wiki interne" }).click();
    await expect(page).toHaveURL(/\/wiki$/);
    await page.getByRole("searchbox", { name: "Rechercher dans le wiki" }).fill("charte");
    await page.getByRole("button", { name: /Charte front/ }).click();
    const reader = page.getByRole("article");
    await expect(reader.getByRole("heading", { name: "Charte front" })).toBeVisible();
    await expect(reader).toContainText("Accessibilité");
    await expect(page.getByRole("list", { name: "Étapes du tutoriel" }).getByRole("listitem")).toHaveCount(5);

    await page.getByRole("link", { name: "Agenda" }).click();
    await expect(page).toHaveURL(/\/agenda$/);
    await expect(page.getByRole("heading", { name: /^Semaine du / })).toBeVisible();

    await page.goto(`/agenda?semaine=${eventWeek}`);
    await expect(page.getByText("Point d'équipe Produit", { exact: true })).toBeVisible();
    await expect(page.getByRole("link", { name: /^Mission : / }).first()).toBeVisible();
  });

  test("Claire voit les événements de ses onboardés", async ({ page }) => {
    await loginAs(page, PERSONAS.manager);
    await expect(page).toHaveURL(/\/manager$/);

    await page.goto(`/agenda?semaine=${eventWeek}`);
    const event = page.getByRole("listitem").filter({ hasText: "Point d'équipe Produit" });
    await expect(event).toContainText("Michel Durand");

    await page.getByRole("link", { name: "Semaine précédente" }).click();
    await expect(page).toHaveURL(/\/agenda\?semaine=\d{4}-\d{2}-\d{2}$/);
    await expect(page.getByText("Aucun rendez-vous cette semaine.")).toBeVisible();
  });
});
