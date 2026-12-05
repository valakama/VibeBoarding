"use client";

import { Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { StagePeriod } from "@/db/schema";
import { PERIOD_LABELS, PERIODS } from "@/lib/domain";

import { FieldLabel, SelectField } from "./fields";
import { MissionEditor } from "./MissionEditor";
import type { DraftMission, DraftOptions, DraftStage, Option } from "./types";

const PERIOD_OPTIONS: Option[] = PERIODS.map((p) => ({ id: p, label: PERIOD_LABELS[p] }));

type StageEditorProps = {
  stage: DraftStage;
  position: number;
  options: DraftOptions;
  /** Toutes les missions du parcours, pour choisir les prérequis. */
  journeyMissions: Option[];
  onStageChange: (patch: Partial<Pick<DraftStage, "period" | "title" | "objective">>) => void;
  onMissionChange: (missionId: string, patch: Partial<DraftMission>) => void;
  onMissionMove: (missionId: string, direction: "up" | "down") => void;
  onMissionRemove: (missionId: string) => void;
  onMissionAdd: () => void;
};

/** Une étape du parcours et ses missions : réutilisé par #28. */
export function StageEditor({
  stage,
  position,
  options,
  journeyMissions,
  onStageChange,
  onMissionChange,
  onMissionMove,
  onMissionRemove,
  onMissionAdd,
}: StageEditorProps) {
  return (
    <section aria-label={`Étape ${position} : ${stage.title}`} className="flex flex-col gap-5 rounded-2xl border bg-card p-6 sm:p-7">
      <div className="flex flex-col gap-1">
        <p className="text-[13px] font-bold tracking-[0.06em] text-muted-foreground uppercase">
          Étape {position} · {PERIOD_LABELS[stage.period]}
        </p>
        <h2 className="text-xl font-semibold tracking-[-0.01em]">{stage.title || "Étape sans titre"}</h2>
      </div>
      <div className="grid gap-4 md:grid-cols-[180px_1fr_1fr]">
        <SelectField
          label="Période"
          value={stage.period}
          options={PERIOD_OPTIONS}
          onChange={(v) => onStageChange({ period: (v ?? stage.period) as StagePeriod })}
        />
        <FieldLabel label="Titre de l'étape">
          {(id) => <Input id={id} value={stage.title} onChange={(e) => onStageChange({ title: e.target.value })} className="h-9 bg-card" />}
        </FieldLabel>
        <FieldLabel label="Objectif de l'étape">
          {(id) => (
            <Input id={id} value={stage.objective} onChange={(e) => onStageChange({ objective: e.target.value })} className="h-9 bg-card" />
          )}
        </FieldLabel>
      </div>
      <ol className="flex flex-col gap-3">
        {stage.missions.map((mission, index) => (
          <MissionEditor
            key={mission.id}
            mission={mission}
            index={index}
            isFirst={index === 0}
            isLast={index === stage.missions.length - 1}
            options={options}
            otherMissions={journeyMissions.filter((m) => m.id !== mission.id)}
            onChange={(patch) => onMissionChange(mission.id, patch)}
            onMove={(direction) => onMissionMove(mission.id, direction)}
            onRemove={() => onMissionRemove(mission.id)}
          />
        ))}
      </ol>
      <Button variant="outline" className="h-auto max-w-full self-start py-2 text-left whitespace-normal" onClick={onMissionAdd}>
        <Plus /> Ajouter une mission à « {stage.title || "cette étape"} »
      </Button>
    </section>
  );
}
