import { isDemoMode } from "@/lib/auth/demo-mode";

import { RunRemindersClient } from "./RunRemindersClient";

/** Emplacement de l'en-tête de la vue admin : déclenche les relances du jour, en démo seulement. */
export function RunRemindersButton() {
  if (!isDemoMode()) return null;
  return <RunRemindersClient />;
}
