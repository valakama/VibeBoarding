import { eq } from "drizzle-orm";

import { db } from "@/db";
import { onboarding } from "@/db/schema";
import { loadDraft, type LoadedDraft } from "@/features/brouillon/load-draft";
import type { CurrentUser } from "@/lib/auth/session";

export type LoadedJourney = LoadedDraft & {
  onboardeeUserId: string;
  /** Missions terminées : affichées en lecture seule et protégées à l'enregistrement. */
  doneMissionIds: string[];
};

/** Parcours à modifier (même forme que le brouillon), ou `null` si introuvable ou hors de portée. */
export async function loadJourneyForEdit(
  onboardingId: string,
  actor: Pick<CurrentUser, "id" | "role">,
): Promise<LoadedJourney | null> {
  const loaded = await loadDraft(onboardingId, actor);
  if (!loaded) return null;
  const row = await db.query.onboarding.findFirst({
    where: eq(onboarding.id, onboardingId),
    columns: { onboardeeUserId: true },
    with: { missions: { columns: { id: true, status: true } } },
  });
  if (!row) return null;
  return {
    ...loaded,
    onboardeeUserId: row.onboardeeUserId,
    doneMissionIds: row.missions.filter((m) => m.status === "done").map((m) => m.id),
  };
}
