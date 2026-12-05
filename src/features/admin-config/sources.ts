import type { SourceItemKind, SourceProvider } from "@/db/schema";
import { SOURCE_CONNECTION_STATUS_LABELS, type SourceConnectionStatus } from "@/lib/domain";

export type SourceItemRow = {
  id: string;
  parentId: string | null;
  kind: SourceItemKind;
  title: string;
  enabledForAi: boolean;
};

export type SourceTreeNode = SourceItemRow & {
  /** Coché et tous ses parents cochés : l'IA le lit. */
  readable: boolean;
  /** Coché, mais un parent décoché le masque à l'IA. */
  blockedByParent: boolean;
  children: SourceTreeNode[];
};

const byTitle = (a: { title: string }, b: { title: string }) => a.title.localeCompare(b.title, "fr");

/** Arbre des éléments d'une source, pour la sélection fine de ce que l'IA lit. */
export function buildSourceTree(items: readonly SourceItemRow[]): SourceTreeNode[] {
  const ids = new Set(items.map((item) => item.id));
  const childrenOf = new Map<string | null, SourceItemRow[]>();
  for (const item of items) {
    const parentId = item.parentId && ids.has(item.parentId) ? item.parentId : null;
    childrenOf.set(parentId, [...(childrenOf.get(parentId) ?? []), item]);
  }

  const build = (parentId: string | null, parentReadable: boolean): SourceTreeNode[] =>
    [...(childrenOf.get(parentId) ?? [])].sort(byTitle).map((item) => {
      const readable = parentReadable && item.enabledForAi;
      return {
        ...item,
        readable,
        blockedByParent: item.enabledForAi && !parentReadable,
        children: build(item.id, readable),
      };
    });

  return build(null, true);
}

function countNodes(nodes: readonly SourceTreeNode[]): number {
  return nodes.reduce((sum, node) => sum + (node.readable ? 1 : 0) + countNodes(node.children), 0);
}

/** Nombre d'éléments que l'IA lit : cochés, ainsi que tous leurs parents. */
export function countReadableItems(items: readonly SourceItemRow[]): number {
  return countNodes(buildSourceTree(items));
}

export function readableCountLabel(count: number): string {
  if (count === 0) return "Aucun élément lu par l'IA";
  return count === 1 ? "1 élément lu par l'IA" : `${count} éléments lus par l'IA`;
}

/** « il y a 2 h » : ancienneté de la dernière synchronisation. */
export function formatSyncAgo(date: Date, now: Date): string {
  const minutes = Math.floor((now.getTime() - date.getTime()) / 60_000);
  if (minutes < 1) return "à l'instant";
  if (minutes < 60) return `il y a ${minutes} min`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `il y a ${hours} h`;
  return `il y a ${Math.floor(hours / 24)} j`;
}

/** Type d'élément compté dans le résumé de chaque source, avec ses libellés singulier et pluriel. */
const COUNTED_KIND: Partial<Record<SourceProvider, { kind: SourceItemKind; one: string; many: string }>> = {
  notion: { kind: "page", one: "page", many: "pages" },
  confluence: { kind: "page", one: "page", many: "pages" },
  slack: { kind: "channel", one: "canal", many: "canaux" },
  drive: { kind: "file", one: "fichier", many: "fichiers" },
};

export type ConnectionSummaryInput = {
  provider: SourceProvider;
  status: SourceConnectionStatus;
  lastSyncedAt: Date | null;
  items: readonly SourceItemRow[];
};

/** « Connecté · 248 pages · synchro il y a 2 h », ou « Non connecté ». */
export function connectionMeta({ provider, status, lastSyncedAt, items }: ConnectionSummaryInput, now: Date): string {
  if (status !== "connected") return SOURCE_CONNECTION_STATUS_LABELS.disconnected;
  const parts = [SOURCE_CONNECTION_STATUS_LABELS.connected];
  const counted = COUNTED_KIND[provider];
  const count = counted ? items.filter((item) => item.kind === counted.kind).length : 0;
  if (counted && count > 0) parts.push(`${count} ${count === 1 ? counted.one : counted.many}`);
  if (lastSyncedAt) parts.push(`synchro ${formatSyncAgo(lastSyncedAt, now)}`);
  return parts.join(" · ");
}
