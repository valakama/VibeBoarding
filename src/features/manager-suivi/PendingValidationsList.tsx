"use client";

import { ExternalLink } from "lucide-react";
import { useId, useState, useTransition } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { InitialsAvatar } from "@/components/vb/initials-avatar";

import { returnDeliverableAction, validateDeliverableAction } from "./actions";
import type { ReviewResult } from "./review-service";
import { validateReturnComment } from "./suivi";

export type PendingValidation = {
  id: string;
  title: string;
  onboardeeName: string;
  deliverableUrl: string | null;
  deliverableNote: string | null;
  /** « 3 déc. » : date du dépôt. */
  submittedLabel: string | null;
};

function report(result: ReviewResult, success: string) {
  if (result.ok) toast.success(success);
  else toast.error(result.error);
}

function ReturnForm({ missionId, onCancel }: { missionId: string; onCancel: () => void }) {
  const fieldId = useId();
  const [comment, setComment] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const checked = validateReturnComment(comment);
    if (!checked.ok) {
      setError(checked.error);
      return;
    }
    setError(null);
    startTransition(async () => report(await returnDeliverableAction(missionId, checked.comment), "Livrable renvoyé"));
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-2 rounded-xl bg-muted/60 p-3">
      <Label htmlFor={fieldId}>Ce qu&apos;il faut reprendre</Label>
      <Textarea
        id={fieldId}
        value={comment}
        onChange={(event) => setComment(event.target.value)}
        aria-invalid={error ? true : undefined}
        className="bg-card"
        placeholder="Ton retour, précis et bienveillant"
      />
      {error ? (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
      <div className="flex justify-end gap-2">
        <Button type="button" variant="ghost" className="rounded-full" onClick={onCancel}>
          Annuler
        </Button>
        <Button type="submit" className="rounded-full" disabled={isPending}>
          Envoyer le retour
        </Button>
      </div>
    </form>
  );
}

function PendingValidationItem({ item }: { item: PendingValidation }) {
  const titleId = useId();
  const [returning, setReturning] = useState(false);
  const [isPending, startTransition] = useTransition();

  function validate() {
    startTransition(async () => report(await validateDeliverableAction(item.id), "Livrable validé"));
  }

  return (
    <li aria-labelledby={titleId} className="flex flex-col gap-3 border-t py-4 first:border-t-0 first:pt-0">
      <div className="flex items-start gap-3">
        <InitialsAvatar name={item.onboardeeName} size="md" />
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <strong id={titleId} className="font-semibold">
            {item.title}
          </strong>
          <span className="text-[13px] text-muted-foreground">
            <span>{item.onboardeeName}</span>
            {item.submittedLabel ? <span> · déposé le {item.submittedLabel}</span> : null}
          </span>
          {item.deliverableNote ? (
            <p className="text-sm italic text-muted-foreground">« {item.deliverableNote} »</p>
          ) : null}
          {item.deliverableUrl ? (
            <a
              href={item.deliverableUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex w-fit items-center gap-1 text-sm font-semibold text-primary hover:underline"
            >
              Voir le livrable
              <ExternalLink className="size-3.5" aria-hidden="true" />
            </a>
          ) : null}
        </div>
      </div>
      {returning ? (
        <ReturnForm missionId={item.id} onCancel={() => setReturning(false)} />
      ) : (
        <div className="flex justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            className="h-10 rounded-full px-4"
            onClick={() => setReturning(true)}
            disabled={isPending}
          >
            Renvoyer
          </Button>
          <Button type="button" className="h-10 rounded-full px-4" onClick={validate} disabled={isPending}>
            Valider
          </Button>
        </div>
      )}
    </li>
  );
}

export function PendingValidationsList({ items }: { items: readonly PendingValidation[] }) {
  if (items.length === 0) return <p className="text-sm text-muted-foreground">Aucun livrable à valider.</p>;
  return (
    <ul className="flex flex-col">
      {items.map((item) => (
        <PendingValidationItem key={item.id} item={item} />
      ))}
    </ul>
  );
}
