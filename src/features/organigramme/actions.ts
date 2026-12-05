"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

import { db } from "@/db";
import { person, team } from "@/db/schema";
import { requireRole } from "@/lib/auth/session";

import { normalizeText, parseContactTopics, parseOrgCsv, type ParsedCsvRow } from "./model";

export type UpdatePersonInput = {
  id: string;
  jobTitle: string;
  teamId: string | null;
  managerPersonId: string | null;
  contactTopicsRaw: string;
};

export type ActionResult = { ok: true; count?: number } | { ok: false; error: string };

function revalidateOrgPaths() {
  revalidatePath("/admin/organigramme");
  revalidatePath("/organigramme");
  revalidatePath("/accueil");
}

export async function updatePersonAction(input: UpdatePersonInput): Promise<ActionResult> {
  await requireRole("admin");
  if (!input.id) return { ok: false, error: "Personne introuvable." };
  if (input.managerPersonId === input.id) {
    return { ok: false, error: "Une personne ne peut pas être son propre manager." };
  }

  await db
    .update(person)
    .set({
      jobTitle: input.jobTitle.trim() || null,
      teamId: input.teamId || null,
      managerPersonId: input.managerPersonId || null,
      contactTopics: parseContactTopics(input.contactTopicsRaw),
    })
    .where(eq(person.id, input.id));

  revalidateOrgPaths();
  return { ok: true };
}

async function ensureTeams(rows: readonly ParsedCsvRow[]): Promise<Map<string, string>> {
  const existing = await db.query.team.findMany({ columns: { id: true, name: true } });
  const map = new Map(existing.map((t) => [normalizeText(t.name), t.id]));

  for (const row of rows) {
    if (!row.teamName) continue;
    const key = normalizeText(row.teamName);
    if (map.has(key)) continue;
    const [created] = await db.insert(team).values({ name: row.teamName }).returning({ id: team.id });
    map.set(key, created.id);
  }
  return map;
}

async function upsertPersonRow(args: {
  row: ParsedCsvRow;
  mode: "merge" | "replace";
  teamIds: Map<string, string>;
  idByName: Map<string, string>;
  idByEmail: Map<string, string>;
}) {
  const { row, mode, teamIds, idByName, idByEmail } = args;
  const teamId = row.teamName ? (teamIds.get(normalizeText(row.teamName)) ?? null) : null;
  const emailKey = row.email.toLowerCase();
  const matchId = (emailKey ? idByEmail.get(emailKey) : undefined) ?? idByName.get(normalizeText(row.fullName));
  const values = { fullName: row.fullName, jobTitle: row.jobTitle || null, teamId, email: row.email || null };

  if (matchId && mode === "merge") {
    await db.update(person).set(values).where(eq(person.id, matchId));
    return;
  }
  const [inserted] = await db.insert(person).values(values).returning({ id: person.id });
  idByName.set(normalizeText(row.fullName), inserted.id);
  if (emailKey) idByEmail.set(emailKey, inserted.id);
}

async function linkManagers(rows: readonly ParsedCsvRow[], idByName: Map<string, string>) {
  for (const row of rows) {
    const personId = idByName.get(normalizeText(row.fullName));
    if (!personId) continue;
    const managerId = row.managerName ? (idByName.get(normalizeText(row.managerName)) ?? null) : null;
    await db
      .update(person)
      .set({ managerPersonId: managerId === personId ? null : managerId })
      .where(eq(person.id, personId));
  }
}

async function applyImportRows(
  rows: readonly ParsedCsvRow[],
  mode: "merge" | "replace",
  teamIds: Map<string, string>,
) {
  if (mode === "replace") await db.delete(person);

  const existing = await db.query.person.findMany({
    columns: { id: true, fullName: true, email: true },
  });
  const idByName = new Map(existing.map((p) => [normalizeText(p.fullName), p.id]));
  const idByEmail = new Map(
    existing.filter((p) => p.email).map((p) => [p.email!.toLowerCase(), p.id]),
  );

  for (const row of rows) {
    await upsertPersonRow({ row, mode, teamIds, idByName, idByEmail });
  }
  await linkManagers(rows, idByName);
}

export async function importOrgCsvAction(args: {
  csvText: string;
  mode: "merge" | "replace";
}): Promise<ActionResult> {
  await requireRole("admin");
  const existing =
    args.mode === "merge"
      ? await db.query.person.findMany({ columns: { fullName: true } })
      : [];
  const preview = parseOrgCsv(args.csvText, existing.map((p) => p.fullName));

  if (preview.rows.length === 0) return { ok: false, error: "Le fichier CSV est vide." };
  if (preview.errorCount > 0) {
    return { ok: false, error: `Import bloqué : ${preview.errorCount} erreur(s) dans le CSV.` };
  }

  const teamIds = await ensureTeams(preview.rows);
  await applyImportRows(preview.rows, args.mode, teamIds);
  revalidateOrgPaths();
  return { ok: true, count: preview.rows.length };
}
