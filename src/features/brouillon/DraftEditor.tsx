"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { toast } from "sonner";

import { saveDraft, validateJourney } from "./actions";
import { BuddyPicker } from "./BuddyPicker";
import { addMission, allMissions, blankMission, draftError, moveMission, removeMission, updateMission, updateStage } from "./draft";
import { DraftHeader } from "./DraftHeader";
import { StageEditor } from "./StageEditor";
import type { Draft, DraftOnboardee, DraftOptions } from "./types";

type DraftEditorProps = {
  onboardee: DraftOnboardee;
  initialDraft: Draft;
  options: DraftOptions;
};

/** Écran de relecture : tient le brouillon en mémoire et l'envoie à l'enregistrement ou à la validation. */
export function DraftEditor({ onboardee, initialDraft, options }: DraftEditorProps) {
  const router = useRouter();
  const [draft, setDraft] = useState(initialDraft);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const firstName = onboardee.name.split(" ")[0];

  const journeyMissions = useMemo(() => allMissions(draft).map((m) => ({ id: m.id, label: m.title || "Mission sans titre" })), [draft]);

  const submit = (mode: "save" | "validate") => {
    const localError = draftError(draft);
    setError(localError);
    if (localError) return;
    startTransition(async () => {
      const action = mode === "save" ? saveDraft : validateJourney;
      const result = await action(onboardee.onboardingId, draft);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      if (mode === "save") {
        toast.success("Brouillon enregistré.");
        return;
      }
      toast.success(`Parcours validé : ${firstName}, ses référents et son buddy sont prévenus.`);
      router.push("/manager");
    });
  };

  return (
    <div className="flex flex-col gap-6">
      <DraftHeader onboardee={onboardee} pending={pending} onSave={() => submit("save")} onValidate={() => submit("validate")} />
      {error ? (
        <p role="alert" className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {error}
        </p>
      ) : null}
      <BuddyPicker
        buddyPersonId={draft.buddyPersonId}
        people={options.people}
        onChange={(buddyPersonId) => setDraft((d) => ({ ...d, buddyPersonId }))}
      />
      {draft.stages.map((stage, index) => (
        <StageEditor
          key={stage.id}
          stage={stage}
          position={index + 1}
          options={options}
          journeyMissions={journeyMissions}
          onStageChange={(patch) => setDraft((d) => updateStage(d, stage.id, patch))}
          onMissionChange={(id, patch) => setDraft((d) => updateMission(d, id, patch))}
          onMissionMove={(id, direction) => setDraft((d) => moveMission(d, id, direction))}
          onMissionRemove={(id) => setDraft((d) => removeMission(d, id))}
          onMissionAdd={() => setDraft((d) => addMission(d, stage.id, blankMission(crypto.randomUUID())))}
        />
      ))}
    </div>
  );
}
