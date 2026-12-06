"use client";

import { useOptimistic, useTransition } from "react";
import { toast } from "sonner";

import { Checkbox } from "@/components/ui/checkbox";
import {
  buildSourceTree,
  countReadableItems,
  readableCountLabel,
  type SourceItemRow,
  type SourceTreeNode,
} from "@/features/admin-config/sources";
import { SOURCE_ITEM_KIND_LABELS } from "@/lib/domain";
import { cn } from "@/lib/utils";

import { setTeamSourceItemEnabledAction } from "./actions";

type Toggle = { id: string; enabled: boolean };

function TreeNodes({
  nodes,
  onToggle,
}: {
  nodes: SourceTreeNode[];
  onToggle: (toggle: Toggle) => void;
}) {
  return (
    <ul className="flex flex-col gap-1">
      {nodes.map((node) => (
        <li key={node.id} className="flex flex-col gap-1">
          <label
            className={cn(
              "flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm hover:bg-muted",
              !node.readable && "text-muted-foreground",
            )}
          >
            <Checkbox
              checked={node.enabledForAi}
              onCheckedChange={(checked) => onToggle({ id: node.id, enabled: checked === true })}
              aria-label={node.title}
            />
            <span className="min-w-0 flex-1 truncate">{node.title}</span>
            <span className="text-xs text-muted-foreground">
              {node.blockedByParent ? "masqué par le parent" : SOURCE_ITEM_KIND_LABELS[node.kind]}
            </span>
          </label>
          {node.children.length > 0 ? (
            <div className="ml-4 border-l border-border pl-2">
              <TreeNodes nodes={node.children} onToggle={onToggle} />
            </div>
          ) : null}
        </li>
      ))}
    </ul>
  );
}

/** Sélection fine des éléments d'une source d'équipe (réutilise la logique arbre d'admin-config). */
export function TeamSourceTree({
  sourceName,
  items,
}: {
  sourceName: string;
  items: SourceItemRow[];
}) {
  const [, startTransition] = useTransition();
  const [optimisticItems, applyToggle] = useOptimistic(items, (current, { id, enabled }: Toggle) =>
    current.map((item) => (item.id === id ? { ...item, enabledForAi: enabled } : item)),
  );

  const onToggle = (toggle: Toggle) =>
    startTransition(async () => {
      applyToggle(toggle);
      const res = await setTeamSourceItemEnabledAction(toggle.id, toggle.enabled);
      if (!res.ok) toast.error(res.error);
    });

  const count = countReadableItems(optimisticItems);

  return (
    <details className="group rounded-2xl border border-border">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-sm">
        <span className="font-semibold">Choisir ce que l&apos;IA lit dans {sourceName}</span>
        <span className="font-semibold text-primary" aria-live="polite">
          {readableCountLabel(count)}
        </span>
      </summary>
      <div className="flex flex-col gap-2 border-t border-border px-2 py-3">
        <p className="px-2 text-[13px] text-muted-foreground">
          Choisis précisément ce que l&apos;IA peut lire pour ton équipe.
        </p>
        <TreeNodes nodes={buildSourceTree(optimisticItems)} onToggle={onToggle} />
      </div>
    </details>
  );
}
