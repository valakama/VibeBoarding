// @vitest-environment node
// (en jsdom, postgres ne reconnaît pas le Buffer du CV et l'envoie comme texte)
// Teste la remise à zéro de la démo sur sa propre base (`vibeboarding_test_reset`) :
// `seed.test.ts` vide `vibeboarding_test` en parallèle, une base partagée ferait échouer l'un ou l'autre.
// Ignoré si Postgres n'est pas joignable (`pnpm db:up` pour le lancer).
import { execSync } from "node:child_process";

import { count, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import * as schema from "@/db/schema";
import { seed } from "@/db/seed/seed";

import { resetDemo, type ResettableDb } from "./reset-demo";

const BASE_URL =
  process.env.DATABASE_URL ??
  "postgres://vibeboarding:vibeboarding@localhost:5432/vibeboarding";
const TEST_URL = BASE_URL.replace(/\/[^/]+$/, "/vibeboarding_test_reset");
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

const NOW = new Date(2026, 11, 4, 10, 0);
const SEED_STATUSES = {
  invited: 1,
  profile_validated: 1,
  draft_ready: 1,
  active: 14,
  completed: 18,
};
const INTRUDER = "camille.laurent@nebula.example";

describe.skipIf(!available)("resetDemo", () => {
  let client: ReturnType<typeof postgres>;
  let db: ResettableDb;

  const countPeople = async () => (await db.select({ n: count() }).from(schema.person))[0].n;
  const countByStatus = async () => {
    const rows = await db
      .select({ status: schema.onboarding.status, n: count() })
      .from(schema.onboarding)
      .groupBy(schema.onboarding.status);
    return Object.fromEntries(rows.map((r) => [r.status, r.n]));
  };
  const expectSeedState = async () => {
    expect(await countPeople()).toBe(42);
    expect(await countByStatus()).toEqual(SEED_STATUSES);
  };

  beforeAll(async () => {
    // Plusieurs connexions : le verrou de remise à zéro en réserve une.
    client = postgres(TEST_URL, { max: 4, onnotice: () => {} });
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

  it("remet la base dans l'état du seed après une démo", async () => {
    await db.insert(schema.user).values({
      id: "intrus",
      name: "Camille Laurent",
      email: INTRUDER,
      emailVerified: false,
    });
    const [mission] = await db.select({ id: schema.mission.id }).from(schema.mission).limit(1);
    await db.update(schema.mission).set({ status: "done" }).where(eq(schema.mission.id, mission.id));

    await resetDemo(db, { now: NOW });

    await expectSeedState();
    expect(await db.query.user.findFirst({ where: eq(schema.user.email, INTRUDER) })).toBeUndefined();
  }, 60_000);

  it("est idempotent sur une base déjà au seed", async () => {
    await resetDemo(db, { now: NOW });
    await resetDemo(db, { now: NOW });

    await expectSeedState();
  }, 60_000);

  it("supporte deux remises à zéro lancées en même temps", async () => {
    await Promise.all([resetDemo(db, { now: NOW }), resetDemo(db, { now: NOW })]);

    await expectSeedState();
  }, 60_000);
});
