import { asc, eq, inArray, isNull, or } from "drizzle-orm";

import { db } from "@/db";
import { objective, onboarding, person, sourceItem, tag, type OnboardingStatus } from "@/db/schema";
import type { CurrentUser } from "@/lib/auth/session";
import { OBJECTIVE_KIND_LABELS } from "@/lib/domain";

import type { Draft, DraftOnboardee, DraftOptions } from "./types";

export type LoadedDraft = {
  onboardee: DraftOnboardee;
  status: OnboardingStatus;
  draft: Draft;
  options: DraftOptions;
};

/** L'admin voit tous les brouillons ; un manager, seulement ceux de ses onboardés. */
export function canReviewDraft(actor: Pick<CurrentUser, "id" | "role">, managerUserId: string | null): boolean {
  return actor.role === "admin" || (actor.role === "manager" && managerUserId === actor.id);
}

async function loadJourney(onboardingId: string) {
  return db.query.onboarding.findFirst({
    where: eq(onboarding.id, onboardingId),
    columns: { id: true, managerUserId: true, teamId: true, jobTitle: true, arrivalDate: true, status: true, buddyPersonId: true },
    with: {
      onboardee: { columns: { name: true } },
      stages: {
        orderBy: (s, { asc: byAsc }) => [byAsc(s.position)],
        with: {
          missions: {
            orderBy: (m, { asc: byAsc }) => [byAsc(m.position)],
            with: {
              tags: { columns: { tagId: true } },
              sources: { columns: { sourceItemId: true } },
              prerequisites: { columns: { prerequisiteMissionId: true } },
            },
          },
        },
      },
    },
  });
}

type Journey = NonNullable<Awaited<ReturnType<typeof loadJourney>>>;

function toDraft(journey: Journey): Draft {
  return {
    buddyPersonId: journey.buddyPersonId,
    stages: journey.stages.map((s) => ({
      id: s.id,
      period: s.period,
      title: s.title,
      objective: s.objective ?? "",
      missions: s.missions.map((m) => ({
        id: m.id,
        title: m.title,
        description: m.description ?? "",
        why: m.why ?? "",
        kind: m.kind,
        objectiveId: m.objectiveId,
        validationType: m.validationType,
        referentPersonId: m.referentPersonId,
        dueDate: m.dueDate,
        tagIds: m.tags.map((t) => t.tagId),
        sourceItemIds: m.sources.map((src) => src.sourceItemId),
        prerequisiteIds: m.prerequisites.map((p) => p.prerequisiteMissionId),
      })),
    })),
  };
}

async function loadOptions(onboardingId: string, teamId: string | null): Promise<DraftOptions> {
  const teamFilter = (column: typeof tag.teamId) => (teamId ? or(eq(column, teamId), isNull(column)) : isNull(column));
  const [people, objectives, tags, sources] = await Promise.all([
    db.query.person.findMany({ columns: { id: true, fullName: true, jobTitle: true }, orderBy: asc(person.fullName) }),
    db.query.objective.findMany({
      columns: { id: true, title: true, kind: true },
      where: teamId ? or(eq(objective.onboardingId, onboardingId), eq(objective.teamId, teamId)) : eq(objective.onboardingId, onboardingId),
    }),
    db.query.tag.findMany({ columns: { id: true, label: true }, where: teamFilter(tag.teamId), orderBy: asc(tag.label) }),
    db.query.sourceItem.findMany({
      columns: { id: true, title: true },
      where: inArray(sourceItem.kind, ["page", "file", "message"]),
      orderBy: asc(sourceItem.title),
    }),
  ]);
  return {
    people: people.map((p) => ({ id: p.id, label: p.fullName, hint: p.jobTitle ?? undefined })),
    objectives: objectives.map((o) => ({ id: o.id, label: o.title, hint: OBJECTIVE_KIND_LABELS[o.kind] })),
    tags: tags.map((t) => ({ id: t.id, label: t.label })),
    sources: sources.map((src) => ({ id: src.id, label: src.title })),
  };
}

/** Brouillon et listes de choix, ou `null` si introuvable ou hors de portée de l'utilisateur. */
export async function loadDraft(onboardingId: string, actor: Pick<CurrentUser, "id" | "role">): Promise<LoadedDraft | null> {
  const journey = await loadJourney(onboardingId);
  if (!journey || !canReviewDraft(actor, journey.managerUserId)) return null;
  return {
    onboardee: {
      onboardingId: journey.id,
      name: journey.onboardee.name,
      jobTitle: journey.jobTitle,
      arrivalDate: journey.arrivalDate,
    },
    status: journey.status,
    draft: toDraft(journey),
    options: await loadOptions(journey.id, journey.teamId),
  };
}
