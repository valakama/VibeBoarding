// Insertion des lignes du seed, table par table, dans l'ordre des clés étrangères.
import type { PgInsertValue, PgTable } from "drizzle-orm/pg-core";

import * as schema from "@/db/schema";

import type { SeedDb, SeedRows } from "./context";

type SeedTx = Parameters<Parameters<SeedDb["transaction"]>[0]>[0];

const BATCH_SIZE = 500;

async function insertAll<T extends PgTable>(tx: SeedTx, table: T, rows: PgInsertValue<T>[]) {
  for (let i = 0; i < rows.length; i += BATCH_SIZE) {
    await tx.insert(table).values(rows.slice(i, i + BATCH_SIZE));
  }
}

export async function insertRows(db: SeedDb, rows: SeedRows) {
  await db.transaction(async (tx) => {
    await insertAll(tx, schema.user, rows.user);
    await insertAll(tx, schema.company, rows.company);
    await insertAll(tx, schema.team, rows.team);
    await insertAll(tx, schema.person, rows.person);
    await insertAll(tx, schema.contextBlock, rows.contextBlock);
    await insertAll(tx, schema.sourceConnection, rows.sourceConnection);
    await insertAll(tx, schema.sourceItem, rows.sourceItem);
    await insertAll(tx, schema.onboarding, rows.onboarding);
    await insertAll(tx, schema.cvDocument, rows.cvDocument);
    await insertAll(tx, schema.profile, rows.profile);
    await insertAll(tx, schema.objective, rows.objective);
    await insertAll(tx, schema.stage, rows.stage);
    await insertAll(tx, schema.mission, rows.mission);
    await insertAll(tx, schema.missionPrerequisite, rows.missionPrerequisite);
    await insertAll(tx, schema.tag, rows.tag);
    await insertAll(tx, schema.missionTag, rows.missionTag);
    await insertAll(tx, schema.missionSource, rows.missionSource);
    await insertAll(tx, schema.missionFeedback, rows.missionFeedback);
    await insertAll(tx, schema.calendarEvent, rows.calendarEvent);
    await insertAll(tx, schema.notification, rows.notification);
  });
}
