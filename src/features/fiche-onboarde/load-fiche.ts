import { eq } from "drizzle-orm";

import { db } from "@/db";
import { onboarding } from "@/db/schema";

import { canViewFiche, type FicheStage } from "./fiche";

/**
 * Fiche d'un onboardé, ou `null` si elle n'existe pas ou n'est pas visible par `actor`.
 * Le profil (réponses de l'onboardé) n'est volontairement jamais lu : le manager ne le voit pas.
 */
export async function loadFiche(id: string, actor: { id: string; role: string }) {
  const row = await db.query.onboarding.findFirst({
    where: eq(onboarding.id, id),
    columns: {
      id: true,
      status: true,
      jobTitle: true,
      arrivalDate: true,
      activatedAt: true,
      completedAt: true,
      managerUserId: true,
    },
    with: {
      onboardee: { columns: { name: true } },
      team: { columns: { name: true } },
      stages: {
        columns: { id: true, title: true, period: true, position: true },
        with: {
          missions: {
            columns: { id: true, title: true, status: true, dueDate: true, completedAt: true },
            orderBy: (mission, { asc }) => [asc(mission.position)],
            with: { feedback: { columns: { useful: true, comment: true } } },
          },
        },
      },
    },
  });
  if (!row || !canViewFiche(actor, row.managerUserId)) return null;

  const stages: FicheStage[] = row.stages.map((stage) => ({
    ...stage,
    missions: stage.missions.map((mission) => ({ ...mission, feedback: mission.feedback ?? null })),
  }));
  return {
    id: row.id,
    status: row.status,
    name: row.onboardee.name,
    jobTitle: row.jobTitle,
    teamName: row.team?.name ?? null,
    arrivalDate: row.arrivalDate,
    activatedAt: row.activatedAt,
    completedAt: row.completedAt,
    stages,
  };
}

export type Fiche = NonNullable<Awaited<ReturnType<typeof loadFiche>>>;
