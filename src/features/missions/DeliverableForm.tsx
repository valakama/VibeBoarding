"use client";

import { useState, useTransition, type FormEvent } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

import { submitDeliverableAction } from "./actions";

export function DeliverableForm({
  missionId,
  initialUrl,
  initialNote,
}: {
  missionId: string;
  initialUrl: string | null;
  initialNote: string | null;
}) {
  const [url, setUrl] = useState(initialUrl ?? "");
  const [note, setNote] = useState(initialNote ?? "");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const res = await submitDeliverableAction({ missionId, url, note });
      if (!res.ok) {
        setError(res.error);
        return;
      }
      toast.success("Livrable envoyé pour validation");
    });
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="deliverable-url">Lien du livrable</Label>
        <Input
          id="deliverable-url"
          type="url"
          placeholder="https://github.com/..."
          value={url}
          onChange={(e) => setUrl(e.target.value)}
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="deliverable-note">Un mot pour ton manager</Label>
        <Textarea
          id="deliverable-note"
          rows={3}
          placeholder="Ce que tu as livré ou tes questions éventuelles"
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />
      </div>

      {error ? <p className="text-sm font-medium text-destructive">{error}</p> : null}

      <Button type="submit" disabled={isPending} className="self-start rounded-full px-6 font-semibold">
        Demander la validation
      </Button>
    </form>
  );
}
