"use server";

import { randomUUID } from "node:crypto";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

import { db } from "@/db";
import { mission, missionFeedback } from "@/db/schema";
import { requireRole } from "@/lib/auth/session";
import { canSubmitDeliverable } from "@/lib/domain";
import { notify } from "@/lib/notify";

import { validateDeliverableInput } from "./detail-model";
import { DeliverableSubmittedEmail } from "./emails/DeliverableSubmittedEmail";

async function findOwnedMission(missionId: string, userId: string) {
  const found = await db.query.mission.findFirst({
    columns: {
      id: true,
      title: true,
      status: true,
      validationType: true,
      onboardingId: true,
    },
    with: {
      onboarding: { columns: { onboardeeUserId: true, managerUserId: true } },
    },
    where: eq(mission.id, missionId),
  });

  if (!found || found.onboarding.onboardeeUserId !== userId) {
    throw new Error("Mission introuvable.");
  }
  return found;
}

function revalidateMissionRoutes(missionId: string) {
  revalidatePath(`/missions/${missionId}`);
  revalidatePath("/parcours");
  revalidatePath("/accueil");
}

/** Coche ou rouvre une mission auto-validée. */
export async function toggleMissionCompletionAction(
  missionId: string,
): Promise<{ ok: true; completed: boolean }> {
  const user = await requireRole("onboardee");
  const found = await findOwnedMission(missionId, user.id);

  if (found.validationType !== "self") {
    throw new Error("Cette mission doit être validée par ton manager.");
  }

  const completed = found.status !== "done";
  await db
    .update(mission)
    .set({
      status: completed ? "done" : "todo",
      completedAt: completed ? new Date() : null,
    })
    .where(eq(mission.id, missionId));

  revalidateMissionRoutes(missionId);
  return { ok: true, completed };
}

/** Dépose un livrable et demande la validation du manager. */
export async function submitDeliverableAction(input: {
  missionId: string;
  url: string;
  note: string;
}): Promise<{ ok: true } | { ok: false; error: string }> {
  const validated = validateDeliverableInput({ url: input.url, note: input.note });
  if (!validated.ok) return validated;

  const user = await requireRole("onboardee");
  const found = await findOwnedMission(input.missionId, user.id);

  if (!canSubmitDeliverable({ validationType: found.validationType, status: found.status })) {
    return { ok: false, error: "Cette mission n'attend pas de livrable." };
  }

  await db
    .update(mission)
    .set({
      status: "submitted",
      deliverableUrl: validated.url,
      deliverableNote: validated.note,
      submittedAt: new Date(),
    })
    .where(eq(mission.id, input.missionId));

  if (found.onboarding.managerUserId) {
    const appUrl = (process.env.APP_URL || "http://localhost:3000").replace(/\/+$/, "");
    await notify(found.onboarding.managerUserId, {
      kind: "deliverable_submitted",
      title: `Livrable déposé : ${found.title}`,
      body: `${user.name} demande la validation de sa mission.`,
      href: "/manager",
      email: {
        subject: `Livrable à valider : ${found.title}`,
        react: DeliverableSubmittedEmail({
          onboardeeName: user.name,
          missionTitle: found.title,
          deliverableUrl: validated.url,
          deliverableNote: validated.note,
          reviewUrl: `${appUrl}/manager`,
        }),
      },
    });
  }

  revalidateMissionRoutes(input.missionId);
  revalidatePath("/manager");
  return { ok: true };
}

/** Enregistre ou met à jour le retour d'utilité d'une mission. */
export async function saveMissionFeedbackAction(input: {
  missionId: string;
  useful: boolean;
  comment: string;
}): Promise<{ ok: true }> {
  const user = await requireRole("onboardee");
  const found = await findOwnedMission(input.missionId, user.id);
  const cleanComment = input.comment.trim();
  const comment = cleanComment.length > 0 ? cleanComment : null;

  await db
    .insert(missionFeedback)
    .values({
      id: randomUUID(),
      missionId: input.missionId,
      onboardingId: found.onboardingId,
      useful: input.useful,
      comment,
    })
    .onConflictDoUpdate({
      target: missionFeedback.missionId,
      set: { useful: input.useful, comment },
    });

  revalidateMissionRoutes(input.missionId);
  return { ok: true };
}
