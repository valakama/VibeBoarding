import { requireRole } from "@/lib/auth/session";

import { completeJourney, shouldCelebrate } from "./completion";
import { RedirectToBravo } from "./RedirectToBravo";
import { completionDeps, findGateState } from "./store";

/**
 * Placée sur l'accueil : à la dernière mission terminée, termine le parcours, prévient le manager
 * et emmène vers `/bravo`. Une fois la fête vue (`celebratedAt`), elle ne fait plus rien.
 */
export async function CompletionGate() {
  const user = await requireRole("onboardee");
  const state = await findGateState(user.id);
  if (!state || !shouldCelebrate(state)) return null;

  await completeJourney(
    { id: state.id, onboardeeName: state.onboardee.name, managerUserId: state.managerUserId },
    completionDeps,
  );
  return <RedirectToBravo />;
}
