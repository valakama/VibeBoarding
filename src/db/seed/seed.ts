// Seed Nébula : un onboardé à chaque état, dates relatives au jour du seed.
// Chaque module ajoute ses lignes au contexte ; l'ordre des appels fixe les identifiants générés.
import { count } from "drizzle-orm";

import * as schema from "@/db/schema";

import { seedActiveOnboardees } from "./active-rows";
import { seedCompletedOnboardings } from "./completed-rows";
import { createContext, type SeedDb, type SeedRows } from "./context";
import { insertRows } from "./insert";
import { seedMichel } from "./michel-rows";
import { seedNotifications } from "./notification-rows";
import { seedOrganisation } from "./org-rows";
import { seedPendingOnboardees } from "./pending-rows";
import { seedSources } from "./source-rows";

export type { SeedDb } from "./context";
export { NINA_CV_PATH } from "./pending-rows";

export type SeedSummary = Record<string, number>;

async function assertEmpty(db: SeedDb) {
  const [{ users }] = await db.select({ users: count() }).from(schema.user);
  if (users > 0) {
    throw new Error("La base n'est pas vide : lance `pnpm db:reset` pour repartir de zéro.");
  }
}

function summarize(rows: SeedRows): SeedSummary {
  return {
    users: rows.user.length,
    teams: rows.team.length,
    people: rows.person.length,
    sourceItems: rows.sourceItem.length,
    onboardings: rows.onboarding.length,
    stages: rows.stage.length,
    missions: rows.mission.length,
    feedbacks: rows.missionFeedback.length,
    events: rows.calendarEvent.length,
    notifications: rows.notification.length,
    cvDocuments: rows.cvDocument.length,
  };
}

export async function seed(db: SeedDb, options: { now?: Date } = {}): Promise<SeedSummary> {
  await assertEmpty(db);
  const ctx = createContext(options.now ?? new Date());

  seedOrganisation(ctx);
  seedSources(ctx);
  const michel = seedMichel(ctx);
  const activeOnboardingIds = new Map([["michel", michel.onboardingId], ...seedActiveOnboardees(ctx)]);
  seedPendingOnboardees(ctx);
  seedCompletedOnboardings(ctx);
  seedNotifications(ctx, { michelMissionIds: michel.missionIds, activeOnboardingIds });

  await insertRows(db, ctx.rows);
  return summarize(ctx.rows);
}
