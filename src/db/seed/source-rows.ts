// Sources simulées (Notion, Drive, Slack…) et leur arborescence.
import type { SeedContext } from "./context";
import { addHours } from "./dates";
import { CONNECTIONS, type SourceItemSeed } from "./data/sources";

type Origin = { baseUrl: string; connectionId: string };

function walkItems(ctx: SeedContext, origin: Origin, items: SourceItemSeed[], parentId: string | null) {
  for (const item of items) {
    const id = ctx.uid();
    ctx.sourceItemId.set(item.key, id);
    ctx.rows.sourceItem.push({
      id,
      connectionId: origin.connectionId,
      parentId,
      kind: item.kind,
      title: item.title,
      url: `${origin.baseUrl}/${item.key}`,
      content: item.content ?? null,
      isReference: item.isReference ?? false,
      enabledForAi: item.enabledForAi ?? true,
    });
    if (item.children) walkItems(ctx, origin, item.children, id);
  }
}

export function seedSources(ctx: SeedContext) {
  for (const connection of CONNECTIONS) {
    const connectionId = ctx.uid();
    ctx.rows.sourceConnection.push({
      id: connectionId,
      provider: connection.provider,
      status: connection.connected ? "connected" : "disconnected",
      summary: connection.summary,
      lastSyncedAt: connection.connected ? addHours(ctx.now, -2) : null,
      teamId: null,
    });
    walkItems(ctx, { baseUrl: connection.baseUrl, connectionId }, connection.items, null);
  }
}
