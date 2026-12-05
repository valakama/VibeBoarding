"use client";

import { useState, useTransition, type FormEvent } from "react";
import { ThumbsDown, ThumbsUp } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { SectionCard } from "@/components/vb/section-card";
import { cn } from "@/lib/utils";

import { saveMissionFeedbackAction } from "./actions";

export function MissionFeedbackCard({
  missionId,
  initialFeedback,
}: {
  missionId: string;
  initialFeedback: { useful: boolean; comment: string | null } | null;
}) {
  const [useful, setUseful] = useState<boolean | null>(initialFeedback?.useful ?? null);
  const [comment, setComment] = useState(initialFeedback?.comment ?? "");
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (useful === null) return;
    startTransition(async () => {
      await saveMissionFeedbackAction({ missionId, useful, comment });
      toast.success("Merci pour ton retour !");
    });
  };

  return (
    <SectionCard title="Cette mission t'a été utile ?" eyebrow="Ton retour">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="flex flex-wrap gap-2.5">
          <Button
            type="button"
            variant={useful === true ? "default" : "outline"}
            aria-pressed={useful === true}
            onClick={() => setUseful(true)}
            className={cn("rounded-full font-semibold")}
          >
            <ThumbsUp className="size-4" aria-hidden="true" />
            Utile
          </Button>
          <Button
            type="button"
            variant={useful === false ? "default" : "outline"}
            aria-pressed={useful === false}
            onClick={() => setUseful(false)}
            className="rounded-full font-semibold"
          >
            <ThumbsDown className="size-4" aria-hidden="true" />
            Pas utile
          </Button>
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="feedback-comment">Commentaire (facultatif)</Label>
          <Textarea
            id="feedback-comment"
            rows={2}
            placeholder="Ce qui t'a aidé ou ce qu'il faudrait améliorer"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
          />
        </div>

        <Button
          type="submit"
          disabled={isPending || useful === null}
          className="self-start rounded-full px-5 font-semibold"
        >
          Enregistrer mon retour
        </Button>
      </form>
    </SectionCard>
  );
}
