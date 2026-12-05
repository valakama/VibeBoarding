import { asc, eq, or } from "drizzle-orm";

import { db } from "@/db";
import { objective, onboarding, stage, type OnboardingStatus } from "@/db/schema";
import { toIsoDate, type PrerequisiteLink } from "@/lib/domain";

import {
  buildMissionDetailViewModel,
  type MissionDetailInput,
  type MissionDetailViewModel,
} from "./detail-model";
import {
  buildParcoursPageViewModel,
  type ParcoursMissionInput,
  type ParcoursPageViewModel,
} from "./model";

export type ParcoursData =
  | { kind: "redirect"; status: OnboardingStatus | null }
  | { kind: "ready"; vm: ParcoursPageViewModel };

async function fetchParcoursOnboarding(userId: string) {
  return db.query.onboarding.findFirst({
    columns: { id: true, status: true, teamId: true },
    with: {
      team: { columns: { name: true } },
      stages: {
        columns: { id: true, period: true, title: true, objective: true, position: true },
        orderBy: [asc(stage.position)],
      },
      missions: {
        columns: {
          id: true,
          stageId: true,
          position: true,
          title: true,
          kind: true,
          validationType: true,
          status: true,
          dueDate: true,
          completedAt: true,
          objectiveId: true,
        },
        with: {
          tags: { with: { tag: { columns: { id: true, label: true } } } },
        },
      },
    },
    where: eq(onboarding.onboardeeUserId, userId),
  });
}

/** Charge le parcours complet et les objectifs de l'onboardé connecté. */
export async function getParcoursData(
  userId: string,
  now: Date = new Date(),
): Promise<ParcoursData> {
  const row = await fetchParcoursOnboarding(userId);
  if (!row || (row.status !== "active" && row.status !== "completed")) {
    return { kind: "redirect", status: row?.status ?? null };
  }

  const objFilter = row.teamId
    ? or(eq(objective.onboardingId, row.id), eq(objective.teamId, row.teamId))
    : eq(objective.onboardingId, row.id);
  const objectiveRows = await db.query.objective.findMany({
    columns: { id: true, kind: true, title: true },
    where: objFilter,
  });

  const missionInputs: ParcoursMissionInput[] = row.missions.map((m) => ({
    ...m,
    tags: m.tags.map((mt) => mt.tag),
  }));

  return {
    kind: "ready",
    vm: buildParcoursPageViewModel({
      stages: row.stages,
      missions: missionInputs,
      objectives: objectiveRows,
      teamName: row.team?.name ?? null,
      today: toIsoDate(now),
    }),
  };
}

async function fetchDetailOnboarding(userId: string) {
  return db.query.onboarding.findFirst({
    columns: { id: true },
    with: {
      team: { columns: { name: true } },
      stages: {
        columns: { id: true, period: true, title: true, objective: true, position: true },
        orderBy: [asc(stage.position)],
      },
      missions: {
        columns: {
          id: true,
          stageId: true,
          position: true,
          title: true,
          description: true,
          why: true,
          kind: true,
          validationType: true,
          status: true,
          dueDate: true,
          completedAt: true,
          objectiveId: true,
          deliverableUrl: true,
          deliverableNote: true,
          managerComment: true,
        },
        with: {
          objective: { columns: { title: true } },
          referent: { columns: { id: true, fullName: true, jobTitle: true, email: true, contactTopics: true } },
          tags: { with: { tag: { columns: { id: true, label: true } } } },
          prerequisites: { columns: { missionId: true, prerequisiteMissionId: true } },
          sources: {
            with: {
              sourceItem: {
                columns: { id: true, title: true, content: true, isReference: true },
                with: { connection: { columns: { provider: true } } },
              },
            },
          },
          calendarEvents: { columns: { id: true, title: true, startsAt: true, endsAt: true, location: true } },
          feedback: { columns: { useful: true, comment: true } },
        },
      },
    },
    where: eq(onboarding.onboardeeUserId, userId),
  });
}

/** Charge le détail complet d'une mission appartenant à l'onboardé connecté. */
export async function getMissionDetailData(
  userId: string,
  missionId: string,
  now: Date = new Date(),
): Promise<MissionDetailViewModel | null> {
  const row = await fetchDetailOnboarding(userId);

  const target = row?.missions.find((m) => m.id === missionId);
  if (!row || !target) return null;

  const allMissions: ParcoursMissionInput[] = row.missions.map((m) => ({
    ...m,
    tags: m.tags.map((mt) => mt.tag),
  }));
  const prerequisites: PrerequisiteLink[] = row.missions.flatMap((m) => m.prerequisites);
  const detailInput: MissionDetailInput = {
    ...target,
    objectiveTitle: target.objective?.title ?? null,
    tags: target.tags.map((mt) => mt.tag),
    sources: target.sources.map((s) => ({
      id: s.sourceItem.id,
      provider: s.sourceItem.connection.provider,
      title: s.sourceItem.title,
      content: s.sourceItem.content,
      isReference: s.sourceItem.isReference,
    })),
    calendarEvents: target.calendarEvents,
  };

  return buildMissionDetailViewModel({
    mission: detailInput,
    stages: row.stages,
    allMissions,
    prerequisites,
    feedback: target.feedback ?? null,
    teamName: row.team?.name ?? null,
    today: toIsoDate(now),
  });
}
