import { asc, eq } from "drizzle-orm";
import { connection } from "next/server";

import { db } from "@/db";
import { sourceConnection, team } from "@/db/schema";
import type { ConnectionView } from "@/features/admin-config/queries";
import type { CurrentUser } from "@/lib/auth/session";

export type TeamConnectionView = ConnectionView & { summary: string | null };

export type ManagerTeamSourcesData = {
  teamId: string;
  teamName: string;
  connections: TeamConnectionView[];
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

export async function loadManagerTeamSources(
  user: Pick<CurrentUser, "id" | "teamId">,
): Promise<ManagerTeamSourcesData | null> {
  await connection();
  const managerTeam = await resolveManagerTeam(user);
  if (!managerTeam) return null;

  const connections = await db.query.sourceConnection.findMany({
    where: eq(sourceConnection.teamId, managerTeam.id),
    orderBy: asc(sourceConnection.createdAt),
    columns: { id: true, provider: true, status: true, summary: true, lastSyncedAt: true },
    with: {
      items: {
        columns: { id: true, parentId: true, kind: true, title: true, enabledForAi: true },
      },
    },
  });

  return {
    teamId: managerTeam.id,
    teamName: managerTeam.name,
    connections,
  };
}
