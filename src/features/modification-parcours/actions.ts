"use server";

import { revalidatePath } from "next/cache";

import { draftError } from "@/features/brouillon/draft";
import { persistDraft } from "@/features/brouillon/save-draft";
import type { Draft } from "@/features/brouillon/types";
import { requireRole } from "@/lib/auth/session";

import { changedReferents, lockDoneMissions, summarizeChanges } from "./changes";
import { loadJourneyForEdit } from "./load";
import { notifyJourneyChanged } from "./notify-changes";

export type SaveChangesResult = { ok: true; summary: string } | { ok: false; error: string };

/** Enregistre les changements d'un parcours en cours et prévient l'onboardé et les nouveaux référents. */
export async function saveJourneyChanges(onboardingId: string, submitted: Draft): Promise<SaveChangesResult> {
  const actor = await requireRole("manager", "admin");
  const loaded = await loadJourneyForEdit(onboardingId, actor);
  if (!loaded) return { ok: false, error: "Tu n'as pas accès à ce parcours." };
  if (loaded.status !== "active") return { ok: false, error: "Ce parcours n'est pas en cours." };

  const locked = lockDoneMissions(loaded.draft, submitted, new Set(loaded.doneMissionIds));
  if (!locked.ok) return locked;
  const invalid = draftError(locked.draft);
  if (invalid) return { ok: false, error: invalid };
  const summary = summarizeChanges(loaded.draft, locked.draft);
  if (summary.count === 0) return { ok: false, error: "Aucun changement à enregistrer." };

  await persistDraft(onboardingId, locked.draft, { activate: false });
  await notifyJourneyChanged({
    onboardeeUserId: loaded.onboardeeUserId,
    onboardeeName: loaded.onboardee.name,
    managerName: actor.name,
    summary: summary.text,
    referents: changedReferents(loaded.draft, locked.draft),
  });
  revalidatePath(`/manager/onboardes/${onboardingId}`);
  return { ok: true, summary: summary.text };
}
