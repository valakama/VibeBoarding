// Bannière d'invitation de /connexion : qui a invité l'onboardé ?
import { eq } from "drizzle-orm";

import { db } from "@/db";
import { onboarding } from "@/db/schema";

/** Nom du manager qui a créé ce parcours, ou `null` (lien invalide, pas de manager). */
export async function getInviterName(onboardingId: string): Promise<string | null> {
  const journey = await db.query.onboarding.findFirst({
    columns: { id: true },
    where: eq(onboarding.id, onboardingId),
    with: { manager: { columns: { name: true } } },
  });
  return journey?.manager?.name ?? null;
}
