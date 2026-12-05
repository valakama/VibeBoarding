"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

import { db } from "@/db";
import { mission, onboarding } from "@/db/schema";
import { requireRole } from "@/lib/auth/session";

export type ToggleSelfMissionResult = {
  ok: boolean;
  completed: boolean;
};

/** Coche ou décoche une mission auto-validée appartenant à l'onboardé connecté. */
export async function toggleSelfMissionAction(
  missionId: string,
): Promise<ToggleSelfMissionResult> {
  const user = await requireRole("onboardee");

  const found = await db.query.mission.findFirst({
    columns: { id: true, status: true, validationType: true },
    with: { onboarding: { columns: { onboardeeUserId: true } } },
    where: eq(mission.id, missionId),
  });

  if (!found || found.onboarding.onboardeeUserId !== user.id) {
    throw new Error("Mission introuvable.");
  }
  if (found.validationType !== "self") {
    throw new Error("Cette mission doit être validée par ton manager.");
  }

  const nextCompleted = found.status !== "done";
  await db
    .update(mission)
    .set({
      status: nextCompleted ? "done" : "todo",
      completedAt: nextCompleted ? new Date() : null,
    })
    .where(and(eq(mission.id, missionId), eq(mission.onboardingId, found.id ? (await getOnboardingId(user.id)) : "")));

  revalidatePath("/accueil");
  return { ok: true, completed: nextCompleted };
}

async function getOnboardingId(userId: string): Promise<string> {
  const row = await db.query.onboarding.findFirst({
    columns: { id: true },
    where: eq(onboarding.onboardeeUserId, userId),
  });
  if (!row) throw new Error("Parcours introuvable.");
  return row.id;
}

/** Enregistre que l'onboardé a terminé ou passé la visite guidée. */
export async function completeTourAction(): Promise<{ ok: boolean }> {
  const user = await requireRole("onboardee");

  await db
    .update(onboarding)
    .set({ tourCompletedAt: new Date() })
    .where(eq(onboarding.onboardeeUserId, user.id));

  revalidatePath("/accueil");
  return { ok: true };
}
