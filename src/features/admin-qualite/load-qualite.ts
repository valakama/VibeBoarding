import { isNotNull } from "drizzle-orm";
import { connection } from "next/server";
import { cache } from "react";

import { db } from "@/db";
import { mission } from "@/db/schema";
import { toIsoDate } from "@/lib/domain";

import type {
  QualityDataset,
  QualityFeedback,
  QualityOnboardingStages,
  QualityReferentMission,
} from "./stats";

async function loadOnboardings(): Promise<QualityOnboardingStages[]> {
  const rows = await db.query.onboarding.findMany({
    columns: { arrivalDate: true, activatedAt: true },
    with: {
      stages: {
        columns: { period: true, position: true },
        with: { missions: { columns: { status: true, completedAt: true } } },
      },
    },
  });
  return rows.map((o) => ({
    arrivalDate: o.arrivalDate ?? null,
    activatedAt: o.activatedAt ? toIsoDate(o.activatedAt) : null,
    stages: o.stages.map((s) => ({
      period: s.period,
      position: s.position,
      missions: s.missions.map((m) => ({
        status: m.status,
        completedAt: m.completedAt ? toIsoDate(m.completedAt) : null,
      })),
    })),
  }));
}

async function loadFeedbacks(): Promise<QualityFeedback[]> {
  const rows = await db.query.missionFeedback.findMany({
    columns: { useful: true, comment: true, createdAt: true },
    with: {
      mission: { columns: { title: true } },
      onboarding: { columns: { id: true }, with: { team: { columns: { name: true } } } },
    },
  });
  return rows.map((f) => ({
    missionTitle: f.mission.title,
    useful: f.useful,
    comment: f.comment,
    createdAt: toIsoDate(f.createdAt),
    teamName: f.onboarding.team?.name ?? null,
  }));
}

async function loadReferentMissions(): Promise<QualityReferentMission[]> {
  const rows = await db.query.mission.findMany({
    where: isNotNull(mission.referentPersonId),
    columns: { dueDate: true, createdAt: true },
    with: { referent: { columns: { id: true, fullName: true, jobTitle: true } } },
  });
  return rows
    .filter((m) => m.referent != null)
    .map((m) => ({
      referentId: m.referent!.id,
      referentName: m.referent!.fullName,
      referentJobTitle: m.referent!.jobTitle,
      date: m.dueDate ?? toIsoDate(m.createdAt),
    }));
}

/** Charge en une fois les données nécessaires aux 4 blocs qualité de /admin (dédupliqué par requête). */
export const loadAdminQualityData = cache(async (): Promise<QualityDataset> => {
  await connection();
  const [onboardings, feedbacks, referentMissions] = await Promise.all([
    loadOnboardings(),
    loadFeedbacks(),
    loadReferentMissions(),
  ]);
  return { onboardings, feedbacks, referentMissions, today: toIsoDate(new Date()) };
});
