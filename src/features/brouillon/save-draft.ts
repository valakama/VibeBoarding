import { and, eq, inArray, notInArray } from "drizzle-orm";

import { db } from "@/db";
import { mission, missionPrerequisite, missionSource, missionTag, onboarding, stage } from "@/db/schema";

import { allMissions } from "./draft";
import type { Draft } from "./types";

type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];

async function saveStages(tx: Tx, onboardingId: string, draft: Draft) {
  for (const s of draft.stages) {
    await tx
      .update(stage)
      .set({ title: s.title.trim(), objective: s.objective.trim() || null, period: s.period })
      .where(and(eq(stage.id, s.id), eq(stage.onboardingId, onboardingId)));
  }
}

async function saveMissions(tx: Tx, onboardingId: string, draft: Draft) {
  const kept = allMissions(draft).filter((m) => !m.isNew).map((m) => m.id);
  await tx
    .delete(mission)
    .where(kept.length ? and(eq(mission.onboardingId, onboardingId), notInArray(mission.id, kept)) : eq(mission.onboardingId, onboardingId));

  for (const s of draft.stages) {
    for (const [position, m] of s.missions.entries()) {
      const values = {
        stageId: s.id,
        position,
        title: m.title.trim(),
        description: m.description.trim() || null,
        why: m.why.trim() || null,
        kind: m.kind,
        objectiveId: m.objectiveId,
        validationType: m.validationType,
        referentPersonId: m.referentPersonId,
        dueDate: m.dueDate || null,
      };
      if (m.isNew) await tx.insert(mission).values({ id: m.id, onboardingId, ...values });
      else await tx.update(mission).set(values).where(and(eq(mission.id, m.id), eq(mission.onboardingId, onboardingId)));
    }
  }
}

async function saveLinks(tx: Tx, draft: Draft) {
  const missions = allMissions(draft);
  const ids = missions.map((m) => m.id);
  if (!ids.length) return;
  await tx.delete(missionTag).where(inArray(missionTag.missionId, ids));
  await tx.delete(missionSource).where(inArray(missionSource.missionId, ids));
  await tx.delete(missionPrerequisite).where(inArray(missionPrerequisite.missionId, ids));

  const tags = missions.flatMap((m) => m.tagIds.map((tagId) => ({ missionId: m.id, tagId })));
  const sources = missions.flatMap((m) => m.sourceItemIds.map((sourceItemId) => ({ missionId: m.id, sourceItemId })));
  const prerequisites = missions.flatMap((m) =>
    m.prerequisiteIds
      .filter((p) => p !== m.id && ids.includes(p))
      .map((prerequisiteMissionId) => ({ missionId: m.id, prerequisiteMissionId })),
  );
  if (tags.length) await tx.insert(missionTag).values(tags);
  if (sources.length) await tx.insert(missionSource).values(sources);
  if (prerequisites.length) await tx.insert(missionPrerequisite).values(prerequisites);
}

/** Enregistre tout le brouillon (étapes, missions, liens, buddy) ; `activate` passe le parcours en `active`. */
export async function persistDraft(onboardingId: string, draft: Draft, { activate }: { activate: boolean }) {
  await db.transaction(async (tx) => {
    await saveStages(tx, onboardingId, draft);
    await saveMissions(tx, onboardingId, draft);
    await saveLinks(tx, draft);
    await tx
      .update(onboarding)
      .set({ buddyPersonId: draft.buddyPersonId, ...(activate ? { status: "active" as const, activatedAt: new Date() } : {}) })
      .where(eq(onboarding.id, onboardingId));
  });
}
