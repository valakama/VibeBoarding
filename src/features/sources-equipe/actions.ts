"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

import { db } from "@/db";
import { sourceConnection, sourceItem } from "@/db/schema";
import { requireRole } from "@/lib/auth/session";

import { findCatalogEntry, type CatalogItem } from "./catalog";
import { resolveManagerTeam } from "./queries";

export type TeamSourceActionResult = { ok: true } | { ok: false; error: string };

const PAGE = "/manager/sources";
type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];

async function insertCatalogItems(
  tx: Tx,
  connectionId: string,
  items: readonly CatalogItem[],
  parentId: string | null,
) {
  for (const item of items) {
    const [row] = await tx
      .insert(sourceItem)
      .values({
        connectionId,
        parentId,
        kind: item.kind,
        title: item.title,
        content: item.content ?? null,
        enabledForAi: item.enabledByDefault ?? true,
      })
      .returning({ id: sourceItem.id });
    if (item.children) {
      await insertCatalogItems(tx, connectionId, item.children, row.id);
    }
  }
}

/** Ajoute une source simulée du catalogue pour l'équipe du manager connecté. */
export async function addTeamSourceAction(catalogKey: string): Promise<TeamSourceActionResult> {
  const user = await requireRole("manager");
  const managerTeam = await resolveManagerTeam(user);
  if (!managerTeam) return { ok: false, error: "Aucune équipe rattachée à ce compte manager." };

  const entry = findCatalogEntry(managerTeam.name, catalogKey);
  if (!entry) return { ok: false, error: "Source introuvable dans le catalogue." };

  const existing = await db.query.sourceConnection.findFirst({
    where: and(eq(sourceConnection.teamId, managerTeam.id), eq(sourceConnection.summary, entry.title)),
    columns: { id: true },
  });
  if (existing) return { ok: false, error: `La source « ${entry.title} » est déjà connectée.` };

  await db.transaction(async (tx) => {
    const [created] = await tx
      .insert(sourceConnection)
      .values({
        provider: entry.provider,
        status: "connected",
        summary: entry.title,
        lastSyncedAt: new Date(),
        teamId: managerTeam.id,
      })
      .returning({ id: sourceConnection.id });
    await insertCatalogItems(tx, created.id, entry.items, null);
  });

  revalidatePath(PAGE);
  return { ok: true };
}

/** Active ou désactive un élément d'une source appartenant à l'équipe du manager. */
export async function setTeamSourceItemEnabledAction(
  itemId: string,
  enabled: boolean,
): Promise<TeamSourceActionResult> {
  const user = await requireRole("manager");
  const managerTeam = await resolveManagerTeam(user);
  if (!managerTeam) return { ok: false, error: "Aucune équipe rattachée." };

  const item = await db.query.sourceItem.findFirst({
    where: eq(sourceItem.id, itemId),
    columns: { id: true },
    with: { connection: { columns: { teamId: true } } },
  });
  if (!item || item.connection.teamId !== managerTeam.id) {
    return { ok: false, error: "Élément de source introuvable." };
  }

  await db.update(sourceItem).set({ enabledForAi: enabled }).where(eq(sourceItem.id, itemId));
  revalidatePath(PAGE);
  return { ok: true };
}

/** Retire une source d'équipe. */
export async function removeTeamSourceAction(connectionId: string): Promise<TeamSourceActionResult> {
  const user = await requireRole("manager");
  const managerTeam = await resolveManagerTeam(user);
  if (!managerTeam) return { ok: false, error: "Aucune équipe rattachée." };

  const deleted = await db
    .delete(sourceConnection)
    .where(and(eq(sourceConnection.id, connectionId), eq(sourceConnection.teamId, managerTeam.id)))
    .returning({ id: sourceConnection.id });
  if (deleted.length === 0) return { ok: false, error: "Source introuvable." };

  revalidatePath(PAGE);
  return { ok: true };
}
