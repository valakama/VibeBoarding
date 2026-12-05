import { and, asc, eq } from "drizzle-orm";
import { connection } from "next/server";

import { db } from "@/db";
import { objective, tag, team } from "@/db/schema";
import type { CurrentUser } from "@/lib/auth/session";

import type { TeamObjectiveItem, TeamTagItem } from "./model";

export type ManagerTeamSettings = {
  teamId: string;
  teamName: string;
  objectives: TeamObjectiveItem[];
  tags: TeamTagItem[];
};

export async function resolveManagerTeam(
  user: Pick<CurrentUser, "id" | "teamId">,
): Promise<{ id: string; name: string } | null> {
  if (user.teamId) {
    const byId = await db.query.team.findFirst({
      where: eq(team.id, user.teamId),
      columns: { id: true, name: true },
    });
    if (byId) return byId;
  }
  const byManager = await db.query.team.findFirst({
    where: eq(team.managerUserId, user.id),
    columns: { id: true, name: true },
  });
  return byManager ?? null;
}

export async function loadManagerTeamSettings(
  user: Pick<CurrentUser, "id" | "teamId">,
): Promise<ManagerTeamSettings | null> {
  await connection();
  const managerTeam = await resolveManagerTeam(user);
  if (!managerTeam) return null;

  const [objectiveRows, tagRows] = await Promise.all([
    db.query.objective.findMany({
      where: and(eq(objective.teamId, managerTeam.id), eq(objective.kind, "team")),
      orderBy: asc(objective.createdAt),
      with: { missions: { columns: { id: true } } },
    }),
    db.query.tag.findMany({
      where: eq(tag.teamId, managerTeam.id),
      orderBy: asc(tag.label),
      with: { missions: { columns: { missionId: true } } },
    }),
  ]);

  return {
    teamId: managerTeam.id,
    teamName: managerTeam.name,
    objectives: objectiveRows.map((o) => ({
      id: o.id,
      title: o.title,
      description: o.description,
      linkedMissionsCount: o.missions.length,
    })),
    tags: tagRows.map((t) => ({
      id: t.id,
      label: t.label,
      color: t.color,
      linkedMissionsCount: t.missions.length,
    })),
  };
}
