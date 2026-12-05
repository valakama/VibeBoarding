"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

import { db } from "@/db";
import { onboarding } from "@/db/schema";
import { requireRole } from "@/lib/auth/session";

import { draftError } from "./draft";
import { canReviewDraft } from "./load-draft";
import { notifyJourneyValidated } from "./notify-validation";
import { persistDraft } from "./save-draft";
import type { Draft, DraftActionResult } from "./types";

async function authorize(onboardingId: string) {
  const actor = await requireRole("manager", "admin");
  const journey = await db.query.onboarding.findFirst({
    where: eq(onboarding.id, onboardingId),
    columns: { managerUserId: true, onboardeeUserId: true, status: true },
    with: { onboardee: { columns: { name: true } } },
  });
  if (!journey || !canReviewDraft(actor, journey.managerUserId)) return null;
  return { actor, journey };
}

/** Enregistre le brouillon sans le valider. */
export async function saveDraft(onboardingId: string, draft: Draft): Promise<DraftActionResult> {
  const access = await authorize(onboardingId);
  if (!access) return { ok: false, error: "Tu n'as pas accès à ce brouillon." };
  if (access.journey.status !== "draft_ready") return { ok: false, error: "Ce parcours a déjà été validé." };
  const error = draftError(draft);
  if (error) return { ok: false, error };

  await persistDraft(onboardingId, draft, { activate: false });
  revalidatePath(`/manager/onboardes/${onboardingId}/brouillon`);
  return { ok: true };
}

/** Enregistre le brouillon, active le parcours et prévient onboardé, référents et buddy. */
export async function validateJourney(onboardingId: string, draft: Draft): Promise<DraftActionResult> {
  const access = await authorize(onboardingId);
  if (!access) return { ok: false, error: "Tu n'as pas accès à ce brouillon." };
  const { actor, journey } = access;
  if (journey.status !== "draft_ready") return { ok: false, error: "Ce parcours a déjà été validé." };
  const error = draftError(draft);
  if (error) return { ok: false, error };

  await persistDraft(onboardingId, draft, { activate: true });
  await notifyJourneyValidated({
    onboardeeUserId: journey.onboardeeUserId,
    onboardeeName: journey.onboardee.name,
    managerName: actor.name,
    draft,
  });
  revalidatePath("/manager");
  return { ok: true };
}
