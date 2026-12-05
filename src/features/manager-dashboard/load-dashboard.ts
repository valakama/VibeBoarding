import { and, eq, ne } from "drizzle-orm";

import { db } from "@/db";
import { objective, onboarding, team } from "@/db/schema";
import type { IsoDate } from "@/lib/domain";

import {
  completedRows,
  dashboardKpis,
  type CompletedRow,
  sortByUrgency,
  teamObjectivesProgress,
  toOnboardeeRow,
  type DashboardKpis,
  type DashboardOnboarding,
  type ObjectiveProgress,
  type OnboardeeRow,
} from "./dashboard";

export type ManagerDashboard = {
  teamName: string | null;
  rows: OnboardeeRow[];
  kpis: DashboardKpis;
  objectives: ObjectiveProgress[];
};

/** Onboardés en cours (hors parcours terminés) suivis par ce manager. */
async function loadOnboardings(managerUserId: string): Promise<DashboardOnboarding[]> {
  const found = await db.query.onboarding.findMany({
    where: and(eq(onboarding.managerUserId, managerUserId), ne(onboarding.status, "completed")),
    columns: { id: true, jobTitle: true, arrivalDate: true, status: true, activatedAt: true },
    with: {
      onboardee: { columns: { name: true } },
      stages: { columns: { id: true, title: true, position: true } },
      missions: { columns: { status: true, dueDate: true, completedAt: true, objectiveId: true, stageId: true } },
    },
  });
  return found.map(({ onboardee, ...rest }) => ({ ...rest, name: onboardee.name }));
}

/** Parcours terminés suivis par ce manager (onglet « Terminés »). */
export async function loadCompletedOnboardings(managerUserId: string): Promise<CompletedRow[]> {
  const found = await db.query.onboarding.findMany({
    where: and(eq(onboarding.managerUserId, managerUserId), eq(onboarding.status, "completed")),
    columns: { id: true, jobTitle: true, arrivalDate: true, activatedAt: true, completedAt: true },
    with: { onboardee: { columns: { name: true } } },
  });
  return completedRows(
    found.map(({ onboardee, completedAt, ...rest }) => ({
      ...rest,
      name: onboardee.name,
      completedAt: completedAt ?? new Date(),
    })),
  );
}

async function loadTeam(teamId: string | null) {
  if (!teamId) return null;
  return db.query.team.findFirst({
    where: eq(team.id, teamId),
    columns: { name: true },
    with: { objectives: { where: eq(objective.kind, "team"), columns: { id: true, title: true } } },
  });
}

export async function loadManagerDashboard(
  manager: { id: string; teamId: string | null },
  today: IsoDate,
): Promise<ManagerDashboard> {
  const [onboardings, managerTeam] = await Promise.all([loadOnboardings(manager.id), loadTeam(manager.teamId)]);
  const rows = sortByUrgency(onboardings.map((o) => toOnboardeeRow(o, today)));
  return {
    teamName: managerTeam?.name ?? null,
    rows,
    kpis: dashboardKpis(rows),
    objectives: teamObjectivesProgress(managerTeam?.objectives ?? [], onboardings),
  };
}
