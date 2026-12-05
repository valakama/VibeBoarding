import { referentAssignments, type ReferentAssignment } from "@/features/brouillon/draft";
import type { Draft, DraftMission } from "@/features/brouillon/types";

export const LOCKED_ERROR = "Les missions terminées ne sont pas modifiables.";

type Located = { mission: DraftMission; stageId: string };

function locate(draft: Draft): Map<string, Located> {
  const byId = new Map<string, Located>();
  for (const stage of draft.stages) {
    for (const mission of stage.missions) byId.set(mission.id, { mission, stageId: stage.id });
  }
  return byId;
}

/** « 2026-12-30 » + 3 → « 2027-01-02 » (calcul en UTC, sans fuseau). */
export function shiftDate(isoDate: string, days: number): string {
  const [year, month, day] = isoDate.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day + days)).toISOString().slice(0, 10);
}

/** Décale de `days` jours les échéances d'une étape, sauf missions verrouillées (terminées) et missions sans date. */
export function shiftStageDueDates(draft: Draft, stageId: string, days: number, locked: ReadonlySet<string>): Draft {
  return {
    ...draft,
    stages: draft.stages.map((stage) =>
      stage.id !== stageId
        ? stage
        : {
            ...stage,
            missions: stage.missions.map((m) =>
              m.dueDate && !locked.has(m.id) ? { ...m, dueDate: shiftDate(m.dueDate, days) } : m,
            ),
          },
    ),
  };
}

/** Reporte une mission à la fin d'une autre étape. */
export function moveMissionToStage(draft: Draft, missionId: string, targetStageId: string): Draft {
  const found = locate(draft).get(missionId);
  if (!found || found.stageId === targetStageId) return draft;
  return {
    ...draft,
    stages: draft.stages.map((stage) => {
      if (stage.id === found.stageId) return { ...stage, missions: stage.missions.filter((m) => m.id !== missionId) };
      if (stage.id === targetStageId) return { ...stage, missions: [...stage.missions, found.mission] };
      return stage;
    }),
  };
}

const COMPARED_FIELDS = [
  "title",
  "description",
  "why",
  "kind",
  "objectiveId",
  "validationType",
  "referentPersonId",
  "tagIds",
  "sourceItemIds",
] as const satisfies readonly (keyof DraftMission)[];

/** Modifiée hors échéance et hors étape ; les prérequis retirés par une suppression ne comptent pas. */
function isEdited(before: DraftMission, after: DraftMission, remainingIds: Set<string>): boolean {
  const prerequisites = (m: DraftMission) => m.prerequisiteIds.filter((id) => remainingIds.has(id)).sort();
  if (JSON.stringify(prerequisites(before)) !== JSON.stringify(prerequisites(after))) return true;
  return COMPARED_FIELDS.some((field) => JSON.stringify(before[field]) !== JSON.stringify(after[field]));
}

function plural(count: number, singular: string, pluralForm: string): string {
  return `${count} ${count > 1 ? pluralForm : singular}`;
}

/** « 2026-12-14 » → « 14 déc. » */
function shortDate(isoDate: string): string {
  return new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short", timeZone: "UTC" }).format(
    new Date(`${isoDate}T00:00:00Z`),
  );
}

export type ChangeSummary = { count: number; text: string };

type ChangeCounts = { added: number; removed: number; moved: number; edited: number; rescheduled: string[] };

function countChanges(before: Draft, after: Draft): ChangeCounts {
  const old = locate(before);
  const now = locate(after);
  const remainingIds = new Set(now.keys());
  const counts: ChangeCounts = {
    added: [...now.keys()].filter((id) => !old.has(id)).length,
    removed: [...old.keys()].filter((id) => !now.has(id)).length,
    moved: 0,
    edited: 0,
    rescheduled: [],
  };
  for (const [id, current] of now) {
    const previous = old.get(id);
    if (!previous) continue;
    if (previous.stageId !== current.stageId) counts.moved += 1;
    const newDue = current.mission.dueDate;
    const dueChanged = previous.mission.dueDate !== newDue;
    if (dueChanged && newDue) counts.rescheduled.push(newDue);
    if (isEdited(previous.mission, current.mission, remainingIds) || (dueChanged && !newDue)) counts.edited += 1;
  }
  return counts;
}

function rescheduledText(dates: string[]): string | null {
  if (dates.length === 0) return null;
  return dates.length === 1 ? `1 échéance décalée au ${shortDate(dates[0])}` : `${dates.length} échéances décalées`;
}

/** Résumé lisible des changements, envoyé à l'onboardé (« 2 missions ajoutées, 1 échéance décalée au 14 déc. »). */
export function summarizeChanges(before: Draft, after: Draft): ChangeSummary {
  const { added, removed, moved, edited, rescheduled } = countChanges(before, after);
  const parts = [
    added && plural(added, "mission ajoutée", "missions ajoutées"),
    removed && plural(removed, "mission supprimée", "missions supprimées"),
    moved && plural(moved, "mission reportée à une autre étape", "missions reportées à une autre étape"),
    rescheduledText(rescheduled),
    edited && plural(edited, "mission modifiée", "missions modifiées"),
  ].filter((part): part is string => Boolean(part));

  return { count: added + removed + moved + rescheduled.length + edited, text: parts.join(", ") };
}

/** Référents à prévenir : ceux des missions ajoutées ou dont le référent a changé. */
export function changedReferents(before: Draft, after: Draft): ReferentAssignment[] {
  const old = locate(before);
  const isNewAssignment = (m: DraftMission) =>
    m.referentPersonId !== null && old.get(m.id)?.mission.referentPersonId !== m.referentPersonId;
  return referentAssignments({
    ...after,
    stages: after.stages.map((stage) => ({ ...stage, missions: stage.missions.filter(isNewAssignment) })),
  });
}

export type LockResult = { ok: true; draft: Draft } | { ok: false; error: string };

/** Les missions terminées restent telles qu'en base : contenu rétabli, suppression ou report refusés. */
export function lockDoneMissions(original: Draft, submitted: Draft, doneIds: ReadonlySet<string>): LockResult {
  const old = locate(original);
  const now = locate(submitted);
  for (const id of doneIds) {
    const previous = old.get(id);
    if (!previous) continue;
    if (now.get(id)?.stageId !== previous.stageId) return { ok: false, error: LOCKED_ERROR };
  }
  return {
    ok: true,
    draft: {
      ...submitted,
      stages: submitted.stages.map((stage) => ({
        ...stage,
        missions: stage.missions.map((m) => (doneIds.has(m.id) ? (old.get(m.id)?.mission ?? m) : m)),
      })),
    },
  };
}
