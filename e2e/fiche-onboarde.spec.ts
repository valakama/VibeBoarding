import { expect, test } from "@playwright/test";
import postgres from "postgres";

import { resetDb } from "./helpers/db";
import { loginAs, PERSONAS } from "./helpers/login";

const DATABASE_URL =
  process.env.DATABASE_URL ?? "postgres://vibeboarding:vibeboarding@localhost:5432/vibeboarding";

const MARC = "marc.leroy@nebula.example";

type Ids = { michel: string; sarah: string; michelProfile: string[] };
let ids: Ids;

test.describe("Fiche d'un onboardé (#29)", () => {
  test.beforeAll(async () => {
    resetDb();
    const sql = postgres(DATABASE_URL, { max: 1, onnotice: () => {} });
    try {
      const rows = await sql<{ name: string; id: string; goals: string | null; last_position: string | null; city: string | null }[]>`
        select u.name, o.id, p.three_month_goals as goals, p.last_position, p.city
        from onboarding o
        join "user" u on u.id = o.onboardee_user_id
        left join profile p on p.onboarding_id = o.id
        where u.name in ('Michel Durand', 'Sarah Benali')
      `;
      const michel = rows.find((r) => r.name === "Michel Durand")!;
      const sarah = rows.find((r) => r.name === "Sarah Benali")!;
      ids = {
        michel: michel.id,
        sarah: sarah.id,
        michelProfile: [michel.goals, michel.last_position, michel.city].filter((v): v is string => Boolean(v)),
      };
    } finally {
      await sql.end({ timeout: 1 });
    }
  });

  test("Claire ouvre la fiche de Michel, puis celle de Sarah avec son analyse", async ({ page }) => {
    await loginAs(page, PERSONAS.manager);
    await expect(page).toHaveURL(/\/manager$/);

    await page.getByRole("link", { name: "Voir Michel Durand" }).click();
    await expect(page).toHaveURL(new RegExp(`/manager/onboardes/${ids.michel}$`));
    await expect(page.getByRole("heading", { level: 1, name: "Michel Durand" })).toBeVisible();
    await expect(page.getByText("Jour 4 · Produit")).toBeVisible();
    await expect(page.getByRole("list", { name: "Étapes du parcours" })).toBeVisible();
    await expect(page.getByRole("list", { name: "Missions · Découvrir Nébula" }).getByRole("listitem")).not.toHaveCount(0);
    await expect(page.getByRole("button", { name: "Relancer" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Analyse du parcours" })).toHaveCount(0);

    // Promesse de la planche Profil : le manager ne voit pas les réponses du profil.
    expect(ids.michelProfile.length).toBeGreaterThan(0);
    const body = await page.locator("main").innerText();
    for (const answer of ids.michelProfile) expect(body).not.toContain(answer);

    await page.goto(`/manager/onboardes/${ids.sarah}`);
    await expect(page.getByRole("heading", { level: 1, name: "Sarah Benali" })).toBeVisible();
    await expect(page.getByText("Parcours terminé", { exact: true })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Analyse du parcours" })).toBeVisible();
    await expect(page.getByRole("region", { name: "Ce qui a bien marché" })).toContainText("Jugée utile");
    await expect(page.getByRole("region", { name: "Ce qui a été plus compliqué" })).toContainText("Jugée pas utile");
    await expect(page.getByText(/^Durée : \d+ jours, soit \d+ de plus que l'objectif de 45 jours\.$/)).toBeVisible();
  });

  test("Marc ne peut pas ouvrir la fiche d'un onboardé de Claire", async ({ page }) => {
    await loginAs(page, MARC);
    await expect(page).toHaveURL(/\/manager$/);

    await page.goto(`/manager/onboardes/${ids.michel}`);
    await expect(page.getByRole("heading", { level: 1, name: "Cette page s'est perdue en route" })).toBeVisible();
    await expect(page.getByText("Michel Durand")).toHaveCount(0);
  });
});
