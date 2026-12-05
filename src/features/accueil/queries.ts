import { asc, eq } from "drizzle-orm";

import { db } from "@/db";
import { onboarding, stage, type OnboardingStatus } from "@/db/schema";
import { toIsoDate, type PrerequisiteLink } from "@/lib/domain";

import {
  buildHeaderViewModel,
  buildMissionItems,
  buildParcoursViewModel,
  shouldRedirectFromAccueil,
  type AccueilHeaderViewModel,
  type AccueilMissionInput,
  type AccueilMissionItem,
  type ParcoursViewModel,
} from "./model";

export type AccueilData =
  | { kind: "redirect"; status: OnboardingStatus | null }
  | {
      kind: "ready";
      tourCompletedAt: Date | null;
      header: AccueilHeaderViewModel;
      parcours: ParcoursViewModel;
      missions: AccueilMissionItem[];
    };

async function fetchOnboardingRow(userId: string) {
  return db.query.onboarding.findFirst({
    columns: {
      id: true,
      status: true,
      jobTitle: true,
      arrivalDate: true,
      tourCompletedAt: true,
    },
    with: {
      manager: { columns: { name: true } },
      team: { columns: { name: true } },
      profile: { columns: { firstName: true } },
      stages: {
        columns: { id: true, period: true, title: true, position: true },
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
        },
        with: {
          prerequisites: { columns: { missionId: true, prerequisiteMissionId: true } },
          sources: {
            with: {
              sourceItem: {
                columns: { id: true, title: true },
                with: { connection: { columns: { provider: true } } },
              },
            },
          },
        },
      },
    },
    where: eq(onboarding.onboardeeUserId, userId),
  });
}

type OnboardingRow = NonNullable<Awaited<ReturnType<typeof fetchOnboardingRow>>>;

function toMissionInputs(missions: OnboardingRow["missions"]): AccueilMissionInput[] {
  return missions.map((m) => ({
    id: m.id,
    stageId: m.stageId,
    position: m.position,
    title: m.title,
    kind: m.kind,
    validationType: m.validationType,
    status: m.status,
    dueDate: m.dueDate,
    completedAt: m.completedAt,
    sources: m.sources.map((s) => ({
      id: s.sourceItem.id,
      provider: s.sourceItem.connection.provider,
      title: s.sourceItem.title,
    })),
  }));
}

function mapReadyAccueilData(
  row: OnboardingRow,
  companyName: string,
  userName: string,
  now: Date,
): AccueilData {
  const today = toIsoDate(now);
  const firstName = row.profile?.firstName?.trim() || userName.split(" ")[0] || userName;
  const teamName = row.team?.name ?? null;
  const missionInputs = toMissionInputs(row.missions);
  const prerequisites: PrerequisiteLink[] = row.missions.flatMap((m) => m.prerequisites);

  return {
    kind: "ready",
    tourCompletedAt: row.tourCompletedAt,
    header: buildHeaderViewModel({
      firstName,
      companyName,
      arrivalDate: row.arrivalDate,
      today,
      jobTitle: row.jobTitle,
      teamName,
      managerName: row.manager?.name ?? null,
    }),
    parcours: buildParcoursViewModel({
      companyName,
      stages: row.stages,
      missions: missionInputs,
      prerequisites,
    }),
    missions: buildMissionItems({
      missions: missionInputs,
      stages: row.stages,
      prerequisites,
      teamName,
      today,
    }),
  };
}

/** Charge les données de l'accueil pour l'onboardé connecté. */
export async function getAccueilData(
  user: { id: string; name: string },
  now: Date = new Date(),
): Promise<AccueilData> {
  const [row, comp] = await Promise.all([
    fetchOnboardingRow(user.id),
    db.query.company.findFirst({ columns: { name: true } }),
  ]);

  if (!row || shouldRedirectFromAccueil(row.status)) {
    return { kind: "redirect", status: row?.status ?? null };
  }

  return mapReadyAccueilData(row, comp?.name ?? "Nébula", user.name, now);
}
