"use server";

import { after } from "next/server";

import { requireRole } from "@/lib/auth/session";

import { runDraftGeneration } from "./generate";
import { defaultGenerationDeps } from "./service";
import { findOnboardingIdOf, generationStore } from "./store";

/**
 * Lance la génération du brouillon pour l'onboardé connecté. Idempotent : la prise est atomique,
 * recharger la page ou appeler deux fois ne lance qu'une génération. La génération elle-même
 * tourne après la réponse (`after`) ; l'écran d'attente se rafraîchit jusqu'au résultat.
 */
export async function startGeneration(): Promise<void> {
  const user = await requireRole("onboardee");
  const onboardingId = await findOnboardingIdOf(user.id);
  if (!onboardingId) return;
  if (!(await generationStore.claim(onboardingId))) return;
  after(() => runDraftGeneration(onboardingId, defaultGenerationDeps));
}
