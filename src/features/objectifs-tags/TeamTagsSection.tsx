"use client";

import { Pencil, Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SectionCard } from "@/components/vb/section-card";
import { cn } from "@/lib/utils";

import { createTagAction, deleteTagAction, updateTagAction } from "./actions";
import {
  resolveTagColorToken,
  TAG_PALETTE_OPTIONS,
  type TagColorKey,
  type TeamTagItem,
} from "./model";

function TagColorSwatchPicker({
  value,
  onChange,
}: {
  value: TagColorKey;
  onChange: (next: TagColorKey) => void;
}) {
  return (
    <div className="flex flex-col gap-2">
      <Label>Couleur dans la palette</Label>
      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Couleur du tag">
        {TAG_PALETTE_OPTIONS.map((option) => {
          const selected = option.key === value;
          return (
            <button
              key={option.key}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => onChange(option.key)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition",
                option.chipClass,
                selected ? "ring-2 ring-ring ring-offset-2 ring-offset-background" : "opacity-80 hover:opacity-100",
              )}
            >
              <span aria-hidden="true" className={cn("size-2 rounded-full", option.dotClass)} />
              {option.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function TagForm({
  initialLabel = "",
  initialColor = "brand",
  submitLabel,
  isPending,
  onCancel,
  onSubmit,
}: {
  initialLabel?: string;
  initialColor?: TagColorKey;
  submitLabel: string;
  isPending: boolean;
  onCancel: () => void;
  onSubmit: (label: string, color: TagColorKey) => void;
}) {
  const [color, setColor] = useState<TagColorKey>(initialColor);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    onSubmit(String(formData.get("label") ?? ""), color);
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="tag-label">Libellé du tag</Label>
        <Input
          id="tag-label"
          name="label"
          required
          placeholder="Ex. : Sécurité, Produit, Culture…"
          defaultValue={initialLabel}
        />
      </div>
      <TagColorSwatchPicker value={color} onChange={setColor} />
      <div className="flex justify-end gap-2 pt-1">
        <Button type="button" variant="outline" onClick={onCancel} className="rounded-full">
          Annuler
        </Button>
        <Button type="submit" disabled={isPending} className="rounded-full px-5">
          {isPending ? "Enregistrement…" : submitLabel}
        </Button>
      </div>
    </form>
  );
}

function TagRow({
  item,
  isPending,
  onEdit,
  onDelete,
}: {
  item: TeamTagItem;
  isPending: boolean;
  onEdit: (item: TeamTagItem) => void;
  onDelete: (item: TeamTagItem) => void;
}) {
  const token = resolveTagColorToken(item.color);
  return (
    <li className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
      <div className="flex min-w-0 items-center gap-3">
        <span
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold",
            token.chipClass,
          )}
        >
          <span aria-hidden="true" className={cn("size-2 rounded-full", token.dotClass)} />
          {item.label}
        </span>
        <span className="text-xs text-muted-foreground tabular-nums">
          {item.linkedMissionsCount > 1
            ? `${item.linkedMissionsCount} missions`
            : `${item.linkedMissionsCount} mission`}
        </span>
      </div>
      <div className="flex shrink-0 items-center gap-1">
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label={`Modifier le tag ${item.label}`}
          onClick={() => onEdit(item)}
          disabled={isPending}
        >
          <Pencil className="size-4" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label={`Supprimer le tag ${item.label}`}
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

function TagDialogs({
  creating,
  editing,
  isPending,
  onCreatingChange,
  onCloseEdit,
  onCreate,
  onUpdate,
}: {
  creating: boolean;
  editing: TeamTagItem | null;
  isPending: boolean;
  onCreatingChange: (open: boolean) => void;
  onCloseEdit: () => void;
  onCreate: (label: string, color: TagColorKey) => void;
  onUpdate: (label: string, color: TagColorKey) => void;
}) {
  return (
    <>
      <Dialog open={creating} onOpenChange={onCreatingChange}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Nouveau tag de thème</DialogTitle>
            <DialogDescription>
              Choisissez un libellé et une couleur issue de la palette active.
            </DialogDescription>
          </DialogHeader>
          <TagForm
            submitLabel="Ajouter le tag"
            isPending={isPending}
            onCancel={() => onCreatingChange(false)}
            onSubmit={onCreate}
          />
        </DialogContent>
      </Dialog>

      <Dialog open={editing !== null} onOpenChange={(open) => !open && onCloseEdit()}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Modifier le tag</DialogTitle>
            <DialogDescription>
              La modification s&apos;applique immédiatement à toutes les missions portant ce tag.
            </DialogDescription>
          </DialogHeader>
          {editing ? (
            <TagForm
              key={editing.id}
              initialLabel={editing.label}
              initialColor={resolveTagColorToken(editing.color).key}
              submitLabel="Enregistrer"
              isPending={isPending}
              onCancel={onCloseEdit}
              onSubmit={onUpdate}
            />
          ) : null}
        </DialogContent>
      </Dialog>
    </>
  );
}

export function TeamTagsSection({ tags }: { tags: readonly TeamTagItem[] }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<TeamTagItem | null>(null);

  const runMutation = (
    fn: () => Promise<{ ok: true } | { ok: false; error: string }>,
    successMessage: string,
    onSuccess?: () => void,
  ) => {
    startTransition(async () => {
      const res = await fn();
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      toast.success(successMessage);
      onSuccess?.();
      router.refresh();
    });
  };

  return (
    <SectionCard
      title="Tags de thème"
      action={
        <Button type="button" size="sm" className="rounded-full" onClick={() => setCreating(true)}>
          <Plus className="size-4" />
          Ajouter un tag
        </Button>
      }
    >
      <p className="text-sm text-muted-foreground">
        Catégories personnalisées proposées dans les parcours et la relecture des brouillons.
      </p>
      {tags.length === 0 ? (
        <p className="text-sm text-muted-foreground">Aucun tag défini pour cette équipe.</p>
      ) : (
        <ul className="flex flex-col divide-y">
          {tags.map((item) => (
            <TagRow
              key={item.id}
              item={item}
              isPending={isPending}
              onEdit={setEditing}
              onDelete={(tagItem) =>
                runMutation(
                  () => deleteTagAction({ id: tagItem.id }),
                  `Tag « ${tagItem.label} » supprimé.`,
                )
              }
            />
          ))}
        </ul>
      )}

      <TagDialogs
        creating={creating}
        editing={editing}
        isPending={isPending}
        onCreatingChange={setCreating}
        onCloseEdit={() => setEditing(null)}
        onCreate={(label, color) =>
          runMutation(() => createTagAction({ label, color }), "Tag ajouté.", () =>
            setCreating(false),
          )
        }
        onUpdate={(label, color) =>
          editing
            ? runMutation(() => updateTagAction({ id: editing.id, label, color }), "Tag mis à jour.", () =>
                setEditing(null),
              )
            : undefined
        }
      />
    </SectionCard>
  );
}
