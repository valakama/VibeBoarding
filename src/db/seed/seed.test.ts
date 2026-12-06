// @vitest-environment node
// (en jsdom, postgres ne reconnaît pas le Buffer du CV et l'envoie comme texte)
// Teste le seed sur une base dédiée (`vibeboarding_test` par défaut).
// Ignoré si Postgres n'est pas joignable (`pnpm db:up` pour le lancer).
import { execSync } from "node:child_process";

import { and, count, eq, lt, ne } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import * as schema from "@/db/schema";

import { seed, type SeedDb } from "./seed";

const BASE_URL =
  process.env.DATABASE_URL ??
  "postgres://vibeboarding:vibeboarding@localhost:5432/vibeboarding";
const TEST_URL =
  process.env.TEST_DATABASE_URL ?? BASE_URL.replace(/\/[^/]+$/, "/vibeboarding_test");
const TEST_DB_NAME = new URL(TEST_URL).pathname.slice(1);

/** Crée la base de test si besoin ; `false` si Postgres est injoignable. */
async function prepareTestDatabase(): Promise<boolean> {
  const admin = postgres(BASE_URL, { max: 1, connect_timeout: 3, onnotice: () => {} });
  try {
    const exists = await admin`select 1 from pg_database where datname = ${TEST_DB_NAME}`;
    if (exists.length === 0) await admin.unsafe(`create database "${TEST_DB_NAME}"`);
    return true;
  } catch {
    return false;
  } finally {
    await admin.end({ timeout: 1 });
  }
}

const available = await prepareTestDatabase();

// Vendredi 4 décembre 2026, 10 h : le « jour » de la maquette.
const NOW = new Date(2026, 11, 4, 10, 0);

describe.skipIf(!available)("seed Nébula", () => {
  let client: ReturnType<typeof postgres>;
  let db: SeedDb;

  beforeAll(async () => {
    client = postgres(TEST_URL, { max: 1, onnotice: () => {} });
    db = drizzle(client, { schema, casing: "snake_case" });
    await client.unsafe("drop schema public cascade; create schema public;");
    execSync("pnpm exec drizzle-kit push --force", {
      env: { ...process.env, DATABASE_URL: TEST_URL },
      stdio: "ignore",
    });
    await seed(db, { now: NOW });
  }, 120_000);

  afterAll(async () => {
    await client?.end({ timeout: 1 });
  });

  it("compte les onboardings par statut", async () => {
    const rows = await db
      .select({ status: schema.onboarding.status, n: count() })
      .from(schema.onboarding)
      .groupBy(schema.onboarding.status);
    const byStatus = Object.fromEntries(rows.map((r) => [r.status, r.n]));
    expect(byStatus).toEqual({
      invited: 1,
      profile_validated: 1,
      draft_ready: 1,
      active: 14,
      completed: 18,
    });

    const teams = await db
      .selectDistinct({ teamId: schema.onboarding.teamId })
      .from(schema.onboarding)
      .where(eq(schema.onboarding.status, "active"));
    expect(teams).toHaveLength(5);
  });

  it("contient les 42 personnes de l'organigramme", async () => {
    const [{ n }] = await db.select({ n: count() }).from(schema.person);
    expect(n).toBe(42);
  });

  it("donne à Michel les données de la planche Main", async () => {
    const michel = await db.query.user.findFirst({
      where: eq(schema.user.email, "michel.durand@nebula.example"),
    });
    const onboarding = await db.query.onboarding.findFirst({
      where: eq(schema.onboarding.onboardeeUserId, michel!.id),
      with: { missions: true, stages: true, calendarEvents: true, buddy: true },
    });

    expect(onboarding?.status).toBe("active");
    // Arrivé le mardi 1er décembre : « Jour 4 » le vendredi 4.
    expect(onboarding?.arrivalDate).toBe("2026-12-01");
    expect(onboarding?.buddy?.fullName).toBe("Yanis Roux");
    expect(onboarding?.stages).toHaveLength(4);
    expect(onboarding?.missions).toHaveLength(6);
    expect(onboarding?.missions.filter((m) => m.status === "done")).toHaveLength(2);
    const late = onboarding!.missions.filter(
      (m) => m.status !== "done" && m.dueDate! < "2026-12-04",
    );
    expect(late.map((m) => m.title)).toEqual(["Compléter ton dossier RH et ta mutuelle"]);
    expect(onboarding?.calendarEvents.map((e) => e.title).sort()).toEqual([
      "1:1 avec Claire",
      "Démo de sprint",
      "Formation sécurité et accès",
      "Point d'équipe Produit",
    ]);
  });

  it("met chaque persona dans son état", async () => {
    const statusOf = async (email: string) => {
      const u = await db.query.user.findFirst({ where: eq(schema.user.email, email) });
      return db.query.onboarding.findFirst({
        where: eq(schema.onboarding.onboardeeUserId, u!.id),
        with: { missions: true, profile: true },
      });
    };

    const amina = await statusOf("amina.diallo@nebula.example");
    expect(amina?.missions.filter((m) => m.status !== "done" && m.dueDate! < "2026-12-04")).toHaveLength(3);
    expect(amina?.missions.filter((m) => m.status === "submitted")).toHaveLength(1);

    const thomas = await statusOf("thomas.girard@nebula.example");
    const remaining = thomas!.missions.filter((m) => m.status !== "done");
    expect(remaining).toHaveLength(1);
    expect(remaining[0].validationType).toBe("self");

    expect((await statusOf("nina.rousseau@nebula.example"))?.status).toBe("invited");
    const paul = await statusOf("paul.lefevre@nebula.example");
    expect(paul?.status).toBe("profile_validated");
    expect(paul?.profile?.validatedAt).toBeTruthy();
    const sofia = await statusOf("sofia.martins@nebula.example");
    expect(sofia?.status).toBe("draft_ready");
    expect(sofia?.missions).toHaveLength(8);
  });

  it("compte 9 missions en retard sur les parcours actifs", async () => {
    const [{ n }] = await db
      .select({ n: count() })
      .from(schema.mission)
      .innerJoin(schema.onboarding, eq(schema.onboarding.id, schema.mission.onboardingId))
      .where(
        and(
          eq(schema.onboarding.status, "active"),
          ne(schema.mission.status, "done"),
          lt(schema.mission.dueDate, "2026-12-04"),
        ),
      );
    expect(n).toBe(9);
  });
});
