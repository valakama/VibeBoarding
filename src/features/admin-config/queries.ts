import { asc, isNull } from "drizzle-orm";

import { db } from "@/db";
import { contextBlock, sourceConnection, type SourceProvider } from "@/db/schema";
import type { SourceConnectionStatus } from "@/lib/domain";

import type { SourceItemRow } from "./sources";

export type ContextBlockView = { id: string; title: string; content: string };

export type ConnectionView = {
  id: string;
  provider: SourceProvider;
  status: SourceConnectionStatus;
  lastSyncedAt: Date | null;
  items: SourceItemRow[];
};

/** Ordre d'affichage des sources, comme la planche. */
const PROVIDER_ORDER: SourceProvider[] = ["notion", "slack", "drive", "calendar", "confluence"];

/** Blocs de contexte de l'entreprise, dans leur ordre. */
export function loadContextBlocks(): Promise<ContextBlockView[]> {
  return db.query.contextBlock.findMany({
    columns: { id: true, title: true, content: true },
    orderBy: [asc(contextBlock.position), asc(contextBlock.createdAt)],
  });
}

/** Sources de l'entreprise (pas celles d'une équipe, #35) avec tous leurs éléments. */
export async function loadCompanyConnections(): Promise<ConnectionView[]> {
  const rows = await db.query.sourceConnection.findMany({
    where: isNull(sourceConnection.teamId),
    columns: { id: true, provider: true, status: true, lastSyncedAt: true },
    with: {
      items: { columns: { id: true, parentId: true, kind: true, title: true, enabledForAi: true } },
    },
  });
  return rows.sort((a, b) => PROVIDER_ORDER.indexOf(a.provider) - PROVIDER_ORDER.indexOf(b.provider));
}
