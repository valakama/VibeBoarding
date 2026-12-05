import { and, asc, desc, eq, type SQL } from "drizzle-orm";

import { db } from "@/db";
import { team, user, type OnboardingStatus, type Role } from "@/db/schema";

import type { AccountFilters } from "./filters";

export type AccountRow = {
  id: string;
  name: string;
  email: string;
  role: Role;
  teamName: string | null;
  createdAt: Date;
  onboarding: { id: string; status: OnboardingStatus; managerName: string | null } | null;
};

export type TeamOption = { id: string; name: string; managerUserId: string | null };
export type ManagerOption = { id: string; name: string; teamId: string | null };

export function loadTeams(): Promise<TeamOption[]> {
  return db.query.team.findMany({
    columns: { id: true, name: true, managerUserId: true },
    orderBy: [asc(team.name)],
  });
}

export function loadManagers(): Promise<ManagerOption[]> {
  return db.query.user.findMany({
    columns: { id: true, name: true, teamId: true },
    where: eq(user.role, "manager"),
    orderBy: [asc(user.name)],
  });
}

/** Tous les comptes, du plus récent au plus ancien, avec leur équipe et leur onboarding éventuel. */
export async function loadAccounts(filters: AccountFilters, teams: TeamOption[]): Promise<AccountRow[]> {
  const conditions: SQL[] = [];
  if (filters.role) conditions.push(eq(user.role, filters.role));
  if (filters.teamId) conditions.push(eq(user.teamId, filters.teamId));

  const [users, onboardings, names] = await Promise.all([
    db.query.user.findMany({
      columns: { id: true, name: true, email: true, role: true, teamId: true, createdAt: true },
      where: conditions.length ? and(...conditions) : undefined,
      orderBy: [desc(user.createdAt), asc(user.name)],
    }),
    db.query.onboarding.findMany({
      columns: { id: true, onboardeeUserId: true, status: true, managerUserId: true },
    }),
    db.query.user.findMany({ columns: { id: true, name: true }, where: eq(user.role, "manager") }),
  ]);

  const teamName = new Map(teams.map((t) => [t.id, t.name]));
  const managerName = new Map(names.map((m) => [m.id, m.name]));
  const byOnboardee = new Map(onboardings.map((o) => [o.onboardeeUserId, o]));

  return users.map(({ teamId, ...row }) => {
    const journey = byOnboardee.get(row.id);
    return {
      ...row,
      teamName: teamId ? (teamName.get(teamId) ?? null) : null,
      onboarding: journey
        ? {
            id: journey.id,
            status: journey.status,
            managerName: journey.managerUserId ? (managerName.get(journey.managerUserId) ?? null) : null,
          }
        : null,
    };
  });
}
