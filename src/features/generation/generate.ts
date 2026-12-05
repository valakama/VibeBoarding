// Orchestration d'une génération : contexte → IA → conversion → enregistrement → notification du manager.
// Les dépendances (base, IA, notification) sont injectées : ce fichier ne parle ni à la base ni à l'API.
import type { GenerateStructuredParams, StructuredResult } from "@/lib/ai";
import { toIsoDate } from "@/lib/domain";

import { buildGenerationContext } from "./context";
import { fallbackDraft } from "./fallback";
import { GENERATION_SYSTEM_PROMPT } from "./prompt";
import { DraftRejectedError, toDraftRows, type DraftRows } from "./rows";
import { draftSchema, type Draft } from "./schema";
import type { GenerationInput } from "./types";

const AI_TIMEOUT_MS = 110_000;

export type GenerationStore = {
  /** Prend la génération de façon atomique : `false` si elle est déjà en cours ou terminée. */
  claim(onboardingId: string): Promise<boolean>;
  load(onboardingId: string): Promise<GenerationInput | null>;
  /** Remplace le brouillon et passe l'onboarding à `draft_ready`, en une transaction. */
  save(onboardingId: string, rows: DraftRows, generationError: string | null): Promise<void>;
  /** Rend la génération reprenable (statut `profile_validated`) après un échec. */
  release(onboardingId: string, generationError: string): Promise<void>;
};

export type GenerationDeps = {
  store: GenerationStore;
  generate: (params: GenerateStructuredParams<Draft>) => Promise<StructuredResult<Draft>>;
  notifyManager: (input: GenerationInput) => Promise<unknown>;
  now?: () => Date;
};

export type GenerationOutcome =
  | { status: "saved"; source: "ai" | "fallback"; error: string | null }
  | { status: "skipped" }
  | { status: "failed"; error: string };

/** Génère et enregistre le brouillon d'un onboarding déjà pris par `store.claim`. Ne lève jamais. */
export async function runDraftGeneration(onboardingId: string, deps: GenerationDeps): Promise<GenerationOutcome> {
  try {
    const input = await deps.store.load(onboardingId);
    if (!input) return { status: "skipped" };
    const outcome = await generateAndSave(input, deps);
    await notifySafely(input, deps);
    return outcome;
  } catch (error) {
    const message = error instanceof Error ? error.message : "erreur inconnue";
    console.error(`[generation] échec pour ${onboardingId}`, error);
    await deps.store.release(onboardingId, message).catch(() => undefined);
    return { status: "failed", error: message };
  }
}

async function generateAndSave(input: GenerationInput, deps: GenerationDeps): Promise<GenerationOutcome> {
  const context = buildGenerationContext(input);
  const today = (deps.now ?? (() => new Date()))();
  const rowOptions = { onboardingId: input.onboarding.id, arrivalDate: input.onboarding.arrivalDate ?? toIsoDate(today) };

  const result = await deps.generate({
    system: GENERATION_SYSTEM_PROMPT,
    content: context.markdown,
    schema: draftSchema,
    effort: "medium",
    fallback: () => fallbackDraft(context),
    timeoutMs: AI_TIMEOUT_MS,
  });

  let source = result.source;
  let error = source === "fallback" ? "IA indisponible : parcours de repli utilisé" : null;
  let rows: DraftRows;
  try {
    rows = toDraftRows(result.data, context, rowOptions);
  } catch (rejection) {
    if (!(rejection instanceof DraftRejectedError)) throw rejection;
    source = "fallback";
    error = `Sortie de l'IA refusée (${rejection.message}) : parcours de repli utilisé`;
    rows = toDraftRows(fallbackDraft(context), context, rowOptions);
  }
  await deps.store.save(input.onboarding.id, rows, error);
  return { status: "saved", source, error };
}

/** Le brouillon est enregistré : une notification manquée ne doit pas le remettre en cause. */
async function notifySafely(input: GenerationInput, deps: GenerationDeps): Promise<void> {
  try {
    await deps.notifyManager(input);
  } catch (error) {
    console.error("[generation] notification du manager impossible", error);
  }
}
