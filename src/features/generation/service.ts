import { generateStructured } from "@/lib/ai";

import type { GenerationDeps } from "./generate";
import { notifyManagerDraftReady } from "./notify-manager";
import { generationStore } from "./store";

/**
 * Dépendances réelles du moteur. `GENERATION_USE_FALLBACK=true` saute l'IA et enregistre directement
 * le parcours de repli (démo hors ligne, essais sans clé).
 */
export const defaultGenerationDeps: GenerationDeps = {
  store: generationStore,
  generate: (params) =>
    process.env.GENERATION_USE_FALLBACK === "true"
      ? Promise.resolve({ data: params.fallback(), source: "fallback" })
      : generateStructured(params),
  notifyManager: notifyManagerDraftReady,
};
