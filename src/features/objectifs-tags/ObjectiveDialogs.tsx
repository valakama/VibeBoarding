"use client";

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
import { Textarea } from "@/components/ui/textarea";

import type { TeamObjectiveItem } from "./model";

function ObjectiveForm({
  initialTitle = "",
  initialDescription = "",
  submitLabel,
  isPending,
  onCancel,
  onSubmit,
}: {
  initialTitle?: string;
  initialDescription?: string;
  submitLabel: string;
  isPending: boolean;
  onCancel: () => void;
  onSubmit: (title: string, description: string) => void;
}) {
  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    onSubmit(String(formData.get("title") ?? ""), String(formData.get("description") ?? ""));
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="objective-title">Intitulé de l&apos;objectif</Label>
        <Input
          id="objective-title"
          name="title"
          required
          placeholder="Ex. : Maîtriser le cycle de release"
          defaultValue={initialTitle}
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="objective-description">Précisions pour l&apos;IA (facultatif)</Label>
        <Textarea
          id="objective-description"
          name="description"
          rows={3}
          placeholder="Contexte ou critères de réussite attendus…"
          defaultValue={initialDescription}
        />
      </div>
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

export function ObjectiveDialogs({
  creating,
  editing,
  isPending,
  onCreatingChange,
  onCloseEdit,
  onCreate,
  onUpdate,
}: {
  creating: boolean;
  editing: TeamObjectiveItem | null;
  isPending: boolean;
  onCreatingChange: (open: boolean) => void;
  onCloseEdit: () => void;
  onCreate: (title: string, description: string) => void;
  onUpdate: (title: string, description: string) => void;
}) {
  return (
    <>
      <Dialog open={creating} onOpenChange={onCreatingChange}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Nouvel objectif d&apos;équipe</DialogTitle>
            <DialogDescription>
              Il apparaîtra immédiatement dans votre tableau de bord et la relecture des brouillons.
            </DialogDescription>
          </DialogHeader>
          <ObjectiveForm
            submitLabel="Ajouter l'objectif"
            isPending={isPending}
            onCancel={() => onCreatingChange(false)}
            onSubmit={onCreate}
          />
        </DialogContent>
      </Dialog>

      <Dialog open={editing !== null} onOpenChange={(open) => !open && onCloseEdit()}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Modifier l&apos;objectif</DialogTitle>
            <DialogDescription>
              Les missions déjà rattachées conserveront leur lien avec cet objectif.
            </DialogDescription>
          </DialogHeader>
          {editing ? (
            <ObjectiveForm
              key={editing.id}
              initialTitle={editing.title}
              initialDescription={editing.description ?? ""}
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
