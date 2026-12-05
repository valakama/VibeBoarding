"use client";

import { Save } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/vb/page-header";
import { addMission, allMissions, blankMission, draftError, moveMission, removeMission, updateMission } from "@/features/brouillon/draft";
import type { Draft, DraftOnboardee, DraftOptions } from "@/features/brouillon/types";

import { saveJourneyChanges } from "./actions";
import { moveMissionToStage, shiftStageDueDates } from "./changes";
import { StagePanel } from "./StagePanel";

type JourneyEditorProps = {
  onboardee: DraftOnboardee;
  initialDraft: Draft;
  options: DraftOptions;
  doneMissionIds: string[];
};

/** Modification d'un parcours en cours : tient le parcours en mémoire, l'envoie à « Enregistrer les changements ». */
export function JourneyEditor({ onboardee, initialDraft, options, doneMissionIds }: JourneyEditorProps) {
  const router = useRouter();
  const [draft, setDraft] = useState(initialDraft);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const locked = useMemo(() => new Set(doneMissionIds), [doneMissionIds]);
  const journeyMissions = useMemo(() => allMissions(draft).map((m) => ({ id: m.id, label: m.title || "Mission sans titre" })), [draft]);

  const save = () => {
    const localError = draftError(draft);
    setError(localError);
    if (localError) return;
    startTransition(async () => {
      const result = await saveJourneyChanges(onboardee.onboardingId, draft);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      toast.success(`Changements enregistrés : ${result.summary}`);
      router.push(`/manager/onboardes/${onboardee.onboardingId}`);
    });
  };

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Modifier le parcours"
        title={onboardee.name}
        subtitle={`${onboardee.jobTitle ?? "Parcours en cours"} · les missions terminées ne sont pas modifiables`}
        actions={
          <Button size="lg" className="h-10 rounded-full px-5" disabled={pending} onClick={save}>
            <Save /> Enregistrer les changements
          </Button>
        }
      />
      {error ? (
        <p role="alert" className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {error}
        </p>
      ) : null}
      {draft.stages.map((stage, index) => (
        <StagePanel
          key={stage.id}
          stage={stage}
          position={index + 1}
          options={options}
          journeyMissions={journeyMissions}
          otherStages={draft.stages.filter((s) => s.id !== stage.id).map((s) => ({ id: s.id, label: s.title }))}
          locked={locked}
          onMissionChange={(id, patch) => setDraft((d) => updateMission(d, id, patch))}
          onMissionMove={(id, direction) => setDraft((d) => moveMission(d, id, direction))}
          onMissionRemove={(id) => setDraft((d) => removeMission(d, id))}
          onMissionAdd={() => setDraft((d) => addMission(d, stage.id, blankMission(crypto.randomUUID())))}
          onMissionReport={(id, target) => setDraft((d) => moveMissionToStage(d, id, target))}
          onShift={(days) => setDraft((d) => shiftStageDueDates(d, stage.id, days, locked))}
        />
      ))}
    </div>
  );
}
