// Convertit la sortie de l'IA en lignes prêtes à insérer : identifiants inconnus ignorés,
// échéances calculées par période, prérequis seulement vers des missions antérieures.
import type { mission, missionPrerequisite, missionSource, missionTag, objective, stage } from "@/db/schema";
import { defaultDueDate, periodIndex } from "@/lib/domain";

import type { GenerationContext } from "./context";
import type { Draft, DraftMission } from "./schema";

/** La sortie de l'IA est inutilisable (aucune étape, étape vide) : l'appelant bascule sur le parcours de repli. */
export class DraftRejectedError extends Error {}

export type DraftRows = {
  buddyPersonId: string | null;
  objectives: (typeof objective.$inferInsert)[];
  stages: (typeof stage.$inferInsert)[];
  missions: (typeof mission.$inferInsert)[];
  prerequisites: (typeof missionPrerequisite.$inferInsert)[];
  missionTags: (typeof missionTag.$inferInsert)[];
  missionSources: (typeof missionSource.$inferInsert)[];
};

type Options = { onboardingId: string; arrivalDate: string; newId?: () => string };

type Lookups = {
  people: Map<string, string>;
  sources: Map<string, string>;
  teamObjectives: Map<string, string>;
  tags: Map<string, string>;
};

function lookupsOf(context: GenerationContext): Lookups {
  return {
    people: new Map(context.people.map((p) => [p.alias, p.id])),
    sources: new Map(context.sources.map((s) => [s.alias, s.id])),
    teamObjectives: new Map(context.objectives.map((o) => [o.alias, o.id])),
    tags: new Map(context.tags.map((t) => [t.label, t.id])),
  };
}

function assertUsable(draft: Draft): void {
  if (draft.stages.length === 0) throw new DraftRejectedError("aucune étape");
  const empty = draft.stages.find((s) => s.missions.length === 0);
  if (empty) throw new DraftRejectedError(`étape vide : ${empty.title}`);
}

function resolveAll(refs: string[], known: Map<string, string>): string[] {
  return [...new Set(refs.map((ref) => known.get(ref)).filter((id): id is string => Boolean(id)))];
}

export function toDraftRows(draft: Draft, context: GenerationContext, options: Options): DraftRows {
  assertUsable(draft);
  const { onboardingId, arrivalDate, newId = () => crypto.randomUUID() } = options;
  const lookups = lookupsOf(context);

  const personalObjectiveIds = new Map(draft.personalObjectives.map((o) => [o.key, newId()]));
  const rows: DraftRows = {
    buddyPersonId: lookups.people.get(draft.buddy.personId) ?? null,
    objectives: draft.personalObjectives.map((o) => ({
      id: personalObjectiveIds.get(o.key),
      kind: "personal",
      onboardingId,
      title: o.title,
    })),
    stages: [],
    missions: [],
    prerequisites: [],
    missionTags: [],
    missionSources: [],
  };

  const missionIds = new Map<string, string>();
  const stages = [...draft.stages].sort((a, b) => periodIndex(a.period) - periodIndex(b.period));
  stages.forEach((draftStage, stageIndex) => {
    const stageId = newId();
    rows.stages.push({
      id: stageId,
      onboardingId,
      position: stageIndex,
      title: draftStage.title,
      objective: draftStage.objective,
      period: draftStage.period,
    });
    for (const draftMission of draftStage.missions) {
      const missionId = newId();
      const objectiveId = lookups.teamObjectives.get(draftMission.objectiveRef ?? "") ?? personalObjectiveIds.get(draftMission.objectiveRef ?? "") ?? null;
      rows.missions.push({
        ...missionColumns(draftMission, lookups),
        id: missionId,
        onboardingId,
        stageId,
        position: rows.missions.length,
        objectiveId,
        dueDate: defaultDueDate(arrivalDate, draftStage.period),
      });
      appendLinks(rows, { draftMission, missionId, missionIds, lookups });
      missionIds.set(draftMission.key, missionId);
    }
  });
  return rows;
}

function missionColumns(draftMission: DraftMission, lookups: Lookups) {
  return {
    title: draftMission.title,
    description: draftMission.description,
    why: draftMission.why,
    kind: draftMission.kind,
    validationType: draftMission.validation,
    status: "todo" as const,
    referentPersonId: lookups.people.get(draftMission.referentPersonId ?? "") ?? null,
  };
}

type LinkParams = { draftMission: DraftMission; missionId: string; missionIds: Map<string, string>; lookups: Lookups };

/** Prérequis (missions antérieures seulement), documents et tags, sans doublon. */
function appendLinks(rows: DraftRows, { draftMission, missionId, missionIds, lookups }: LinkParams): void {
  const earlier = resolveAll(draftMission.prerequisites, missionIds);
  rows.prerequisites.push(...earlier.map((prerequisiteMissionId) => ({ missionId, prerequisiteMissionId })));
  rows.missionSources.push(...resolveAll(draftMission.sourceIds, lookups.sources).map((sourceItemId) => ({ missionId, sourceItemId })));
  rows.missionTags.push(...resolveAll(draftMission.tags, lookups.tags).map((tagId) => ({ missionId, tagId })));
}
