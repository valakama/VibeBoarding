"use server";

import { and, eq, max } from "drizzle-orm";
import { revalidatePath } from "next/cache";

import { db } from "@/db";
import { contextBlock, sourceConnection, sourceItem } from "@/db/schema";
import { requireRole } from "@/lib/auth/session";

import { parseContextBlockInput, type ContextBlockInput } from "./context-block";
import { FAKE_CONFLUENCE_DISABLED, FAKE_CONFLUENCE_ITEMS, type FakeItem } from "./fake-confluence";

export type ActionResult = { ok: true } | { ok: false; error: string };

const PAGE = "/admin/configuration";

export async function addContextBlock(input: ContextBlockInput): Promise<ActionResult> {
  await requireRole("admin");
  const parsed = parseContextBlockInput(input);
  if (!parsed.ok) return parsed;
  const [{ last }] = await db.select({ last: max(contextBlock.position) }).from(contextBlock);
  await db.insert(contextBlock).values({ ...parsed.value, position: (last ?? -1) + 1 });
  revalidatePath(PAGE);
  return { ok: true };
}

export async function updateContextBlock(id: string, input: ContextBlockInput): Promise<ActionResult> {
  await requireRole("admin");
  const parsed = parseContextBlockInput(input);
  if (!parsed.ok) return parsed;
  await db.update(contextBlock).set(parsed.value).where(eq(contextBlock.id, id));
  revalidatePath(PAGE);
  return { ok: true };
}

export async function deleteContextBlock(id: string): Promise<ActionResult> {
  await requireRole("admin");
  await db.delete(contextBlock).where(eq(contextBlock.id, id));
  revalidatePath(PAGE);
  return { ok: true };
}

/** Coche ou décoche un élément de source : seul ce qui est coché part dans le prompt de génération (#15). */
export async function setSourceItemEnabled(id: string, enabled: boolean): Promise<ActionResult> {
  await requireRole("admin");
  await db.update(sourceItem).set({ enabledForAi: enabled }).where(eq(sourceItem.id, id));
  revalidatePath(PAGE);
  return { ok: true };
}

type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];

async function insertFakeItems(tx: Tx, connectionId: string, items: FakeItem[], parentId: string | null) {
  for (const item of items) {
    const [row] = await tx
      .insert(sourceItem)
      .values({
        connectionId,
        parentId,
        kind: item.kind,
        title: item.title,
        content: item.content ?? null,
        enabledForAi: !FAKE_CONFLUENCE_DISABLED.has(item.title),
      })
      .returning({ id: sourceItem.id });
    if (item.children) await insertFakeItems(tx, connectionId, item.children, row.id);
  }
}

/** Connexion simulée : la source passe à « Connecté » avec un contenu factice. */
export async function connectSource(connectionId: string): Promise<ActionResult> {
  await requireRole("admin");
  await db.transaction(async (tx) => {
    const updated = await tx
      .update(sourceConnection)
      .set({ status: "connected", lastSyncedAt: new Date(), summary: "Espaces Ingénierie et Direction." })
      .where(and(eq(sourceConnection.id, connectionId), eq(sourceConnection.status, "disconnected")))
      .returning({ id: sourceConnection.id });
    if (updated.length === 0) return;
    await tx.delete(sourceItem).where(eq(sourceItem.connectionId, connectionId));
    await insertFakeItems(tx, connectionId, FAKE_CONFLUENCE_ITEMS, null);
  });
  revalidatePath(PAGE);
  return { ok: true };
}
