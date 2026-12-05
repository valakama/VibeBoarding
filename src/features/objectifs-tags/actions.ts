"use server";

import { and, count, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

import { db } from "@/db";
import { mission, objective, tag } from "@/db/schema";
import { requireRole } from "@/lib/auth/session";

import { canDeleteObjective, validateObjectiveInput, validateTagInput } from "./model";
import { resolveManagerTeam } from "./queries";

export type ActionResult = { ok: true } | { ok: false; error: string };

function revalidateTeamPages() {
  revalidatePath("/manager/equipe");
  revalidatePath("/manager");
  revalidatePath("/manager/onboardes", "layout");
}

async function requireManagerTeamId(): Promise<string | null> {
  const user = await requireRole("manager");
  const managerTeam = await resolveManagerTeam(user);
  return managerTeam?.id ?? null;
}

export async function createObjectiveAction(input: {
  title: string;
  description?: string | null;
}): Promise<ActionResult> {
  const teamId = await requireManagerTeamId();
  if (!teamId) return { ok: false, error: "Aucune équipe rattachée à ce compte manager." };

  const validated = validateObjectiveInput(input);
  if (!validated.ok) return validated;

  await db.insert(objective).values({
    kind: "team",
    teamId,
    title: validated.data.title,
    description: validated.data.description,
  });

  revalidateTeamPages();
  return { ok: true };
}

export async function updateObjectiveAction(input: {
  id: string;
  title: string;
  description?: string | null;
}): Promise<ActionResult> {
  const teamId = await requireManagerTeamId();
  if (!teamId) return { ok: false, error: "Aucune équipe rattachée à ce compte manager." };

  const validated = validateObjectiveInput(input);
  if (!validated.ok) return validated;

  const updated = await db
    .update(objective)
    .set({
      title: validated.data.title,
      description: validated.data.description,
      updatedAt: new Date(),
    })
    .where(and(eq(objective.id, input.id), eq(objective.teamId, teamId), eq(objective.kind, "team")))
    .returning({ id: objective.id });

  if (updated.length === 0) return { ok: false, error: "Objectif introuvable." };

  revalidateTeamPages();
  return { ok: true };
}

export async function deleteObjectiveAction(input: { id: string }): Promise<ActionResult> {
  const teamId = await requireManagerTeamId();
  if (!teamId) return { ok: false, error: "Aucune équipe rattachée à ce compte manager." };

  const [linked] = await db
    .select({ value: count() })
    .from(mission)
    .where(eq(mission.objectiveId, input.id));

  const check = canDeleteObjective(linked?.value ?? 0);
  if (!check.allowed) return { ok: false, error: check.reason };

  const deleted = await db
    .delete(objective)
    .where(and(eq(objective.id, input.id), eq(objective.teamId, teamId), eq(objective.kind, "team")))
    .returning({ id: objective.id });

  if (deleted.length === 0) return { ok: false, error: "Objectif introuvable." };

  revalidateTeamPages();
  return { ok: true };
}

export async function createTagAction(input: {
  label: string;
  color: string;
}): Promise<ActionResult> {
  const teamId = await requireManagerTeamId();
  if (!teamId) return { ok: false, error: "Aucune équipe rattachée à ce compte manager." };

  const existing = await db.query.tag.findMany({
    where: eq(tag.teamId, teamId),
    columns: { label: true },
  });

  const validated = validateTagInput({
    label: input.label,
    color: input.color,
    existingLabels: existing.map((t) => t.label),
  });
  if (!validated.ok) return validated;

  await db.insert(tag).values({
    teamId,
    label: validated.data.label,
    color: validated.data.color,
  });

  revalidateTeamPages();
  return { ok: true };
}

export async function updateTagAction(input: {
  id: string;
  label: string;
  color: string;
}): Promise<ActionResult> {
  const teamId = await requireManagerTeamId();
  if (!teamId) return { ok: false, error: "Aucune équipe rattachée à ce compte manager." };

  const existing = await db.query.tag.findMany({
    where: eq(tag.teamId, teamId),
    columns: { id: true, label: true },
  });
  const current = existing.find((t) => t.id === input.id);
  if (!current) return { ok: false, error: "Tag introuvable." };

  const validated = validateTagInput({
    label: input.label,
    color: input.color,
    existingLabels: existing.map((t) => t.label),
    currentLabel: current.label,
  });
  if (!validated.ok) return validated;

  await db
    .update(tag)
    .set({ label: validated.data.label, color: validated.data.color, updatedAt: new Date() })
    .where(and(eq(tag.id, input.id), eq(tag.teamId, teamId)));

  revalidateTeamPages();
  return { ok: true };
}

export async function deleteTagAction(input: { id: string }): Promise<ActionResult> {
  const teamId = await requireManagerTeamId();
  if (!teamId) return { ok: false, error: "Aucune équipe rattachée à ce compte manager." };

  const deleted = await db
    .delete(tag)
    .where(and(eq(tag.id, input.id), eq(tag.teamId, teamId)))
    .returning({ id: tag.id });

  if (deleted.length === 0) return { ok: false, error: "Tag introuvable." };

  revalidateTeamPages();
  return { ok: true };
}
