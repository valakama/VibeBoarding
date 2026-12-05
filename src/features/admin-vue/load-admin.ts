import { db } from "@/db";

import type { AdminOnboarding } from "./stats";

/** Tous les parcours de Nébula, avec ce qu'il faut pour la vue globale. */
export async function loadAdminOnboardings(): Promise<AdminOnboarding[]> {
  const found = await db.query.onboarding.findMany({
    columns: { id: true, status: true, arrivalDate: true, activatedAt: true, completedAt: true },
    with: {
      onboardee: { columns: { name: true } },
      manager: { columns: { name: true } },
      team: { columns: { name: true } },
      missions: { columns: { status: true, dueDate: true, completedAt: true, kind: true } },
    },
  });
  return found.map(({ onboardee, manager, team, ...rest }) => ({
    ...rest,
    name: onboardee.name,
    managerName: manager?.name ?? null,
    teamName: team?.name ?? null,
  }));
}
