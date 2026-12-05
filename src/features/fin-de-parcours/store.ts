import { and, eq } from "drizzle-orm";

import { db } from "@/db";
import { onboarding } from "@/db/schema";
import { generateStructured } from "@/lib/ai";
import { notify } from "@/lib/notify";

import type { CompletionDeps, TipsContext } from "./completion";

export const completionDeps: CompletionDeps = {
  async markCompleted(onboardingId, at) {
    const updated = await db
      .update(onboarding)
      .set({ status: "completed", completedAt: at })
      .where(and(eq(onboarding.id, onboardingId), eq(onboarding.status, "active")))
      .returning({ id: onboarding.id });
    return updated.length > 0;
  },
  notify,
  async saveTips(onboardingId, tips) {
    await db.update(onboarding).set({ finalTips: tips }).where(eq(onboarding.id, onboardingId));
  },
  // Même interrupteur que la génération du parcours : démo hors ligne, essais sans clé.
  generate: (params) =>
    process.env.GENERATION_USE_FALLBACK === "true"
      ? Promise.resolve({ data: params.fallback(), source: "fallback" })
      : generateStructured(params),
  now: () => new Date(),
};

/** Ce que la porte de fin de parcours lit pour l'onboardé connecté. */
export async function findGateState(userId: string) {
  return db.query.onboarding.findFirst({
    where: eq(onboarding.onboardeeUserId, userId),
    columns: { id: true, status: true, celebratedAt: true, managerUserId: true },
    with: {
      onboardee: { columns: { name: true } },
      missions: { columns: { status: true } },
    },
  });
}

export async function markCelebrated(onboardingId: string, at: Date) {
  await db.update(onboarding).set({ celebratedAt: at }).where(eq(onboarding.id, onboardingId));
}

function findBravoRow(userId: string) {
  return db.query.onboarding.findFirst({
    where: eq(onboarding.onboardeeUserId, userId),
    columns: {
      id: true,
      status: true,
      jobTitle: true,
      arrivalDate: true,
      completedAt: true,
      celebratedAt: true,
      finalTips: true,
      managerUserId: true,
    },
    with: {
      onboardee: { columns: { name: true } },
      team: { columns: { name: true } },
      profile: { columns: { firstName: true, skills: true, threeMonthGoals: true } },
      missions: { columns: { status: true, title: true } },
      feedbacks: { columns: { comment: true } },
    },
  });
}

type BravoRow = NonNullable<Awaited<ReturnType<typeof findBravoRow>>>;

function tipsContext(row: BravoRow, firstName: string): TipsContext {
  return {
    firstName,
    jobTitle: row.jobTitle,
    teamName: row.team?.name ?? null,
    skills: row.profile?.skills ?? [],
    threeMonthGoals: row.profile?.threeMonthGoals ?? null,
    missions: row.missions.map((m) => m.title),
    feedbackComments: row.feedbacks.flatMap((f) => (f.comment ? [f.comment] : [])),
  };
}

/** Tout ce qu'affiche `/bravo`, pour l'onboardé connecté. */
export async function loadBravo(userId: string) {
  const row = await findBravoRow(userId);
  if (!row) return null;
  const firstName = row.profile?.firstName?.trim() || row.onboardee.name.split(" ")[0];
  return { ...row, firstName, context: tipsContext(row, firstName) };
}
