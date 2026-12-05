"use client";

import { useId, useState, useTransition } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

import type { ActionResult } from "./actions";
import type { ContextBlockInput } from "./context-block";

type ContextBlockFormProps = {
  initial?: ContextBlockInput;
  submitLabel: string;
  onSubmit: (input: ContextBlockInput) => Promise<ActionResult>;
  onDone: () => void;
  onDelete?: () => Promise<ActionResult>;
};

/** Formulaire d'un bloc de contexte (ajout ou modification). */
export function ContextBlockForm({ initial, submitLabel, onSubmit, onDone, onDelete }: ContextBlockFormProps) {
  const titleId = useId();
  const contentId = useId();
  const [title, setTitle] = useState(initial?.title ?? "");
  const [content, setContent] = useState(initial?.content ?? "");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const run = (action: () => Promise<ActionResult>) =>
    startTransition(async () => {
      const result = await action();
      if (result.ok) onDone();
      else setError(result.error);
    });

  return (
    <form
      className="flex flex-col gap-3 rounded-2xl bg-muted p-4"
      onSubmit={(event) => {
        event.preventDefault();
        run(() => onSubmit({ title, content }));
      }}
    >
      <div className="flex flex-col gap-1.5">
        <label htmlFor={titleId} className="text-xs font-semibold text-muted-foreground">
          Titre du bloc
        </label>
        <Input id={titleId} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Ex. Rituels d'équipe" className="bg-card" />
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor={contentId} className="text-xs font-semibold text-muted-foreground">
          Contenu
        </label>
        <Textarea
          id={contentId}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={3}
          placeholder="Ce que l'IA doit savoir sur ce sujet."
          className="bg-card"
        />
      </div>
      {error ? (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
      <div className="flex flex-wrap items-center gap-2">
        <Button type="submit" disabled={pending} className="h-9 rounded-full px-4 font-semibold">
          {submitLabel}
        </Button>
        <Button type="button" variant="outline" disabled={pending} onClick={onDone} className="h-9 rounded-full px-4 font-semibold">
          Annuler
        </Button>
        {onDelete ? (
          <Button
            type="button"
            variant="destructive"
            disabled={pending}
            onClick={() => run(onDelete)}
            className="ml-auto h-9 rounded-full px-4 font-semibold"
          >
            Supprimer
          </Button>
        ) : null}
      </div>
    </form>
  );
}
