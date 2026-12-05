"use client";

import { Pencil, Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { SectionCard } from "@/components/vb/section-card";

import {
  createObjectiveAction,
  deleteObjectiveAction,
  updateObjectiveAction,
} from "./actions";
import { canDeleteObjective, type TeamObjectiveItem } from "./model";
import { ObjectiveDialogs } from "./ObjectiveDialogs";

function ObjectiveRow({
  item,
  isPending,
  onEdit,
  onDelete,
}: {
  item: TeamObjectiveItem;
  isPending: boolean;
  onEdit: (item: TeamObjectiveItem) => void;
  onDelete: (item: TeamObjectiveItem) => void;
}) {
  const countLabel =
    item.linkedMissionsCount > 1
      ? `${item.linkedMissionsCount} missions`
      : `${item.linkedMissionsCount} mission`;

  return (
    <li className="flex items-start justify-between gap-3 py-3.5 first:pt-0 last:pb-0">
      <div className="min-w-0 flex-1">
        <p className="font-medium leading-snug text-foreground">{item.title}</p>
        {item.description ? (
          <p className="mt-0.5 text-sm text-muted-foreground">{item.description}</p>
        ) : null}
        <p className="mt-1 text-xs text-muted-foreground tabular-nums">
          {item.linkedMissionsCount === 0
            ? "Aucune mission rattachée"
            : `${countLabel} rattachée(s)`}
        </p>
      </div>
      <div className="flex shrink-0 items-center gap-1">
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label={`Modifier l'objectif ${item.title}`}
          onClick={() => onEdit(item)}
          disabled={isPending}
        >
          <Pencil className="size-4" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label={`Supprimer l'objectif ${item.title}`}
          onClick={() => onDelete(item)}
          disabled={isPending}
          className="text-muted-foreground hover:text-destructive"
        >
          <Trash2 className="size-4" />
        </Button>
      </div>
    </li>
  );
}

function ObjectivesList({
  objectives,
  refusalMessage,
  isPending,
  onEdit,
  onDelete,
}: {
  objectives: readonly TeamObjectiveItem[];
  refusalMessage: string | null;
  isPending: boolean;
  onEdit: (item: TeamObjectiveItem) => void;
  onDelete: (item: TeamObjectiveItem) => void;
}) {
  return (
    <>
      <p className="text-sm text-muted-foreground">
        L&apos;IA rattache les missions d&apos;équipe de vos nouveaux arrivants à ces objectifs.
      </p>
      {refusalMessage ? (
        <div
          role="alert"
          className="rounded-xl border border-status-late-fg/20 bg-status-late-bg px-3.5 py-2.5 text-sm text-status-late-fg"
        >
          {refusalMessage}
        </div>
      ) : null}
      {objectives.length === 0 ? (
        <p className="text-sm text-muted-foreground">Aucun objectif d&apos;équipe pour l&apos;instant.</p>
      ) : (
        <ul className="flex flex-col divide-y">
          {objectives.map((item) => (
            <ObjectiveRow
              key={item.id}
              item={item}
              isPending={isPending}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
        </ul>
      )}
    </>
  );
}

export function TeamObjectivesSection({ objectives }: { objectives: readonly TeamObjectiveItem[] }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<TeamObjectiveItem | null>(null);
  const [refusalMessage, setRefusalMessage] = useState<string | null>(null);

  const runMutation = (
    fn: () => Promise<{ ok: true } | { ok: false; error: string }>,
    msg: string,
    onDone?: () => void,
  ) => {
    setRefusalMessage(null);
    startTransition(async () => {
      const res = await fn();
      if (!res.ok) {
        setRefusalMessage(res.error);
        toast.error(res.error);
        return;
      }
      toast.success(msg);
      onDone?.();
      router.refresh();
    });
  };

  const handleDelete = (item: TeamObjectiveItem) => {
    const check = canDeleteObjective(item.linkedMissionsCount);
    if (!check.allowed) {
      setRefusalMessage(check.reason);
      toast.error(check.reason);
      return;
    }
    runMutation(() => deleteObjectiveAction({ id: item.id }), "Objectif supprimé.");
  };

  return (
    <SectionCard
      title="Objectifs d'équipe"
      action={
        <Button type="button" size="sm" className="rounded-full" onClick={() => setCreating(true)}>
          <Plus className="size-4" />
          Ajouter un objectif
        </Button>
      }
    >
      <ObjectivesList
        objectives={objectives}
        refusalMessage={refusalMessage}
        isPending={isPending}
        onEdit={setEditing}
        onDelete={handleDelete}
      />
      <ObjectiveDialogs
        creating={creating}
        editing={editing}
        isPending={isPending}
        onCreatingChange={setCreating}
        onCloseEdit={() => setEditing(null)}
        onCreate={(title, description) =>
          runMutation(() => createObjectiveAction({ title, description }), "Objectif ajouté.", () =>
            setCreating(false),
          )
        }
        onUpdate={(title, description) =>
          editing
            ? runMutation(
                () => updateObjectiveAction({ id: editing.id, title, description }),
                "Objectif mis à jour.",
                () => setEditing(null),
              )
            : undefined
        }
      />
    </SectionCard>
  );
}
