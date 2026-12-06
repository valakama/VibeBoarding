// Remise à zéro de la démo entre deux battles : vide toutes les tables puis relance le seed Nébula.
import { sql } from "drizzle-orm";
import type { Sql } from "postgres";

import { seed, type SeedDb, type SeedSummary } from "@/db/seed/seed";

/** Instance drizzle avec son client postgres-js, pour réserver une connexion au verrou. */
export type ResettableDb = SeedDb & { $client: Sql };

/** Clé du verrou consultatif : une seule remise à zéro à la fois, tous processus confondus. */
const RESET_LOCK_KEY = 20261206;

async function truncateAllTables(db: SeedDb) {
  await db.transaction(async (tx) => {
    // Liste lue dans pg_tables, jamais en dur : le schéma peut encore bouger.
    const tables = await tx.execute<{ tablename: string }>(
      sql`select tablename from pg_tables where schemaname = 'public'`,
    );
    const list = tables.map((t) => `"public"."${t.tablename}"`).join(", ");
    if (list) await tx.execute(sql.raw(`truncate ${list} restart identity cascade`));
  });
}

/**
 * Vide toutes les tables de `public` puis relance le seed (dates relatives à `now`).
 * Le verrou de session est pris sur une connexion réservée : il couvre vidage et seed,
 * et un second appel simultané attend puis refait une remise à zéro complète.
 */
export async function resetDemo(db: ResettableDb, options: { now?: Date } = {}): Promise<SeedSummary> {
  const lock = await db.$client.reserve();
  try {
    await lock`select pg_advisory_lock(${RESET_LOCK_KEY})`;
    try {
      await truncateAllTables(db);
      return await seed(db, options);
    } finally {
      await lock`select pg_advisory_unlock(${RESET_LOCK_KEY})`;
    }
  } finally {
    lock.release();
  }
}
