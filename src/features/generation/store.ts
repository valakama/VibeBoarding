// Accès à la base pour la génération : lecture du contexte, prise atomique, enregistrement du brouillon.
import { and, asc, eq, isNull, lt, or } from "drizzle-orm";

import { db } from "@/db";
import {
  contextBlock,
  mission,
  missionPrerequisite,
  missionSource,
  missionTag,
  objective,
  onboarding,
  person,
  sourceConnection,
  sourceItem,
  stage,
  tag,
  team,
  type OnboardingStatus,
} from "@/db/schema";

import type { DraftRows } from "./rows";
import type { GenerationStore } from "./generate";
import type { GenerationInput } from "./types";

/** Une génération « en cours » depuis plus longtemps est considérée comme perdue et peut être reprise. */
const STALE_AFTER_MS = 3 * 60_000;

type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];

async function claim(onboardingId: string): Promise<boolean> {
  const staleBefore = new Date(Date.now() - STALE_AFTER_MS);
  const claimed = await db
    .update(onboarding)
    .set({ status: "generating", generationError: null })
    .where(
      and(
        eq(onboarding.id, onboardingId),
        or(eq(onboarding.status, "profile_validated"), and(eq(onboarding.status, "generating"), lt(onboarding.updatedAt, staleBefore))),
      ),
    )
    .returning({ id: onboarding.id });
  return claimed.length > 0;
}

/** Données de l'entreprise (et de l'équipe) lues en parallèle. */
function loadSharedData(teamId: string | null) {
  return Promise.all([
    db.query.company.findFirst({ columns: { name: true } }),
    db.select({ title: contextBlock.title, content: contextBlock.content }).from(contextBlock).orderBy(asc(contextBlock.position)),
    db
      .select({
        id: sourceItem.id,
        parentId: sourceItem.parentId,
        provider: sourceConnection.provider,
        kind: sourceItem.kind,
        title: sourceItem.title,
        content: sourceItem.content,
        isReference: sourceItem.isReference,
        enabledForAi: sourceItem.enabledForAi,
        connectionTeamId: sourceConnection.teamId,
        status: sourceConnection.status,
      })
      .from(sourceItem)
      .innerJoin(sourceConnection, eq(sourceItem.connectionId, sourceConnection.id)),
    teamId
      ? db.select({ id: objective.id, title: objective.title }).from(objective).where(and(eq(objective.kind, "team"), eq(objective.teamId, teamId)))
      : [],
    db
      .select({ id: tag.id, label: tag.label })
      .from(tag)
      .where(teamId ? or(eq(tag.teamId, teamId), isNull(tag.teamId)) : isNull(tag.teamId)),
    db
      .select({ id: person.id, fullName: person.fullName, jobTitle: person.jobTitle, teamName: team.name, contactTopics: person.contactTopics })
      .from(person)
      .leftJoin(team, eq(person.teamId, team.id)),
  ]);
}

async function load(onboardingId: string): Promise<GenerationInput | null> {
  const found = await db.query.onboarding.findFirst({
    where: eq(onboarding.id, onboardingId),
    with: {
      onboardee: { columns: { name: true, personId: true } },
      manager: { columns: { personId: true } },
      team: { columns: { name: true } },
      profile: true,
    },
  });
  if (!found) return null;

  const [companyRow, blocks, items, objectives, tags, people] = await loadSharedData(found.teamId);
  return {
    companyName: companyRow?.name ?? "l'entreprise",
    onboarding: {
      id: found.id,
      onboardeeName: found.onboardee.name,
      onboardeePersonId: found.onboardee.personId,
      managerUserId: found.managerUserId,
      managerPersonId: found.manager?.personId ?? null,
      jobTitle: found.jobTitle,
      arrivalDate: found.arrivalDate,
      teamId: found.teamId,
      teamName: found.team?.name ?? null,
    },
    profile: found.profile,
    contextBlocks: blocks,
    sources: items.map(({ status, ...item }) => ({ ...item, connected: status === "connected" })),
    teamObjectives: objectives,
    tags,
    people,
  };
}

async function insertRows(tx: Tx, rows: DraftRows): Promise<void> {
  if (rows.objectives.length > 0) await tx.insert(objective).values(rows.objectives);
  if (rows.stages.length > 0) await tx.insert(stage).values(rows.stages);
  if (rows.missions.length > 0) await tx.insert(mission).values(rows.missions);
  if (rows.prerequisites.length > 0) await tx.insert(missionPrerequisite).values(rows.prerequisites);
  if (rows.missionTags.length > 0) await tx.insert(missionTag).values(rows.missionTags);
  if (rows.missionSources.length > 0) await tx.insert(missionSource).values(rows.missionSources);
}

async function save(onboardingId: string, rows: DraftRows, generationError: string | null): Promise<void> {
  await db.transaction(async (tx) => {
    // Un brouillon précédent (génération reprise) est remplacé en entier.
    await tx.delete(mission).where(eq(mission.onboardingId, onboardingId));
    await tx.delete(stage).where(eq(stage.onboardingId, onboardingId));
    await tx.delete(objective).where(and(eq(objective.onboardingId, onboardingId), eq(objective.kind, "personal")));
    await insertRows(tx, rows);
    await tx
      .update(onboarding)
      .set({ status: "draft_ready", buddyPersonId: rows.buddyPersonId, draftGeneratedAt: new Date(), generationError })
      .where(eq(onboarding.id, onboardingId));
  });
}

async function release(onboardingId: string, generationError: string): Promise<void> {
  await db.update(onboarding).set({ status: "profile_validated", generationError }).where(eq(onboarding.id, onboardingId));
}

export const generationStore: GenerationStore = { claim, load, save, release };

export async function findOnboardingIdOf(onboardeeUserId: string): Promise<string | null> {
  const found = await db.query.onboarding.findFirst({ columns: { id: true }, where: eq(onboarding.onboardeeUserId, onboardeeUserId) });
  return found?.id ?? null;
}

export type WaitingInfo = {
  status: OnboardingStatus;
  arrivalDate: string | null;
  managerName: string | null;
  companyName: string;
};

/** Ce que l'écran d'attente affiche, ou `null` si la personne n'a pas de parcours. */
export async function loadWaitingInfo(onboardeeUserId: string): Promise<WaitingInfo | null> {
  const [found, companyRow] = await Promise.all([
    db.query.onboarding.findFirst({
      columns: { status: true, arrivalDate: true },
      where: eq(onboarding.onboardeeUserId, onboardeeUserId),
      with: { manager: { columns: { name: true } } },
    }),
    db.query.company.findFirst({ columns: { name: true } }),
  ]);
  if (!found) return null;
  return {
    status: found.status,
    arrivalDate: found.arrivalDate,
    managerName: found.manager?.name ?? null,
    companyName: companyRow?.name ?? "l'entreprise",
  };
}
