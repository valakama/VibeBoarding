"use client";

import { CalendarClock, MoveRight, Plus } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FieldLabel, SelectField } from "@/features/brouillon/fields";
import { MissionEditor } from "@/features/brouillon/MissionEditor";
import type { DraftMission, DraftOptions, DraftStage, Option } from "@/features/brouillon/types";
import { PERIOD_LABELS } from "@/lib/domain";

import { LockedMission } from "./LockedMission";

type StagePanelProps = {
  stage: DraftStage;
  position: number;
  options: DraftOptions;
  journeyMissions: Option[];
  otherStages: Option[];
  locked: ReadonlySet<string>;
  onMissionChange: (missionId: string, patch: Partial<DraftMission>) => void;
  onMissionMove: (missionId: string, direction: "up" | "down") => void;
  onMissionRemove: (missionId: string) => void;
  onMissionAdd: () => void;
  onMissionReport: (missionId: string, targetStageId: string) => void;
  onShift: (days: number) => void;
};

/** Une étape d'un parcours en cours : missions modifiables, missions terminées figées, décalage et report. */
export function StagePanel(props: StagePanelProps) {
  const { stage, position, options, journeyMissions, locked } = props;
  const movable = stage.missions.filter((m) => !locked.has(m.id));

  return (
    <section aria-label={`Étape ${position} : ${stage.title}`} className="flex flex-col gap-5 rounded-2xl border bg-card p-6 sm:p-7">
      <div className="flex flex-col gap-1">
        <p className="text-[13px] font-bold tracking-[0.06em] text-muted-foreground uppercase">
          Étape {position} · {PERIOD_LABELS[stage.period]}
        </p>
        <h2 className="text-xl font-semibold tracking-[-0.01em]">{stage.title}</h2>
      </div>
      <ol className="flex flex-col gap-3">
        {stage.missions.map((mission, index) =>
          locked.has(mission.id) ? (
            <LockedMission key={mission.id} mission={mission} />
          ) : (
            <MissionEditor
              key={mission.id}
              mission={mission}
              index={index}
              isFirst={index === 0}
              isLast={index === stage.missions.length - 1}
              options={options}
              otherMissions={journeyMissions.filter((m) => m.id !== mission.id)}
              onChange={(patch) => props.onMissionChange(mission.id, patch)}
              onMove={(direction) => props.onMissionMove(mission.id, direction)}
              onRemove={() => props.onMissionRemove(mission.id)}
            />
          ),
        )}
      </ol>
      <Button variant="outline" className="h-auto max-w-full self-start py-2 text-left whitespace-normal" onClick={props.onMissionAdd}>
        <Plus /> Ajouter une mission à « {stage.title} »
      </Button>
      <div className="grid gap-4 border-t pt-5 lg:grid-cols-2">
        <ShiftControl onShift={props.onShift} />
        {movable.length > 0 && props.otherStages.length > 0 ? (
          <ReportControl missions={movable} stages={props.otherStages} onReport={props.onMissionReport} />
        ) : null}
      </div>
    </section>
  );
}

function ShiftControl({ onShift }: { onShift: (days: number) => void }) {
  const [days, setDays] = useState("7");
  const value = Number.parseInt(days, 10);
  return (
    <div className="flex flex-wrap items-end gap-2">
      <FieldLabel label="Décaler l'étape de (jours)" className="w-44">
        {(id) => <Input id={id} type="number" value={days} onChange={(e) => setDays(e.target.value)} className="h-9 bg-card" />}
      </FieldLabel>
      <Button variant="outline" disabled={!Number.isFinite(value) || value === 0} onClick={() => onShift(value)}>
        <CalendarClock /> Décaler les échéances
      </Button>
    </div>
  );
}

type ReportControlProps = {
  missions: DraftMission[];
  stages: Option[];
  onReport: (missionId: string, targetStageId: string) => void;
};

function ReportControl({ missions, stages, onReport }: ReportControlProps) {
  const [missionId, setMissionId] = useState<string | null>(null);
  const [stageId, setStageId] = useState<string | null>(null);
  const report = () => {
    if (!missionId || !stageId) return;
    onReport(missionId, stageId);
    setMissionId(null);
  };
  return (
    <div className="flex flex-wrap items-end gap-2">
      <SelectField
        label="Mission à reporter"
        value={missionId}
        options={missions.map((m) => ({ id: m.id, label: m.title }))}
        emptyLabel="Choisir une mission"
        onChange={setMissionId}
        className="min-w-44 flex-1"
      />
      <SelectField label="Vers l'étape" value={stageId} options={stages} emptyLabel="Choisir une étape" onChange={setStageId} className="min-w-40 flex-1" />
      <Button variant="outline" disabled={!missionId || !stageId} onClick={report}>
        <MoveRight /> Reporter
      </Button>
    </div>
  );
}
