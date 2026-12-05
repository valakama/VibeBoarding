"use client";

import { ChevronDown, ChevronUp, Pencil, Trash2 } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { formatIsoDate } from "./draft";
import { MissionForm } from "./MissionForm";
import type { DraftMission, DraftOptions, Option } from "./types";

type MissionEditorProps = {
  mission: DraftMission;
  index: number;
  isFirst: boolean;
  isLast: boolean;
  options: DraftOptions;
  otherMissions: Option[];
  onChange: (patch: Partial<DraftMission>) => void;
  onMove: (direction: "up" | "down") => void;
  onRemove: () => void;
};

function summary(mission: DraftMission, people: Option[]): string {
  const referent = people.find((p) => p.id === mission.referentPersonId)?.label;
  return [
    mission.validationType === "manager" ? "Validée par le manager" : "Cochée par l'onboardé",
    referent ? `Référent : ${referent}` : null,
    mission.dueDate ? `Échéance : ${formatIsoDate(mission.dueDate)}` : null,
  ]
    .filter(Boolean)
    .join(" · ");
}

/** Carte d'une mission : résumé, réordonnancement, suppression, et formulaire dépliable. */
export function MissionEditor({ mission, index, isFirst, isLast, options, otherMissions, onChange, onMove, onRemove }: MissionEditorProps) {
  const [open, setOpen] = useState(Boolean(mission.isNew));
  const label = mission.title || "Mission sans titre";

  return (
    <li
      aria-label={`Mission : ${label}`}
      className={cn("flex flex-col gap-4 rounded-xl border bg-background p-4", open && "border-primary/40")}
    >
      <div className="flex items-start gap-3">
        <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-tint text-xs font-bold text-tint-foreground">
          {index + 1}
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <p className="font-semibold">{label}</p>
          <p className="text-xs text-muted-foreground">{summary(mission, options.people)}</p>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <Button variant="ghost" size="icon-sm" aria-label={`Monter « ${label} »`} disabled={isFirst} onClick={() => onMove("up")}>
            <ChevronUp />
          </Button>
          <Button variant="ghost" size="icon-sm" aria-label={`Descendre « ${label} »`} disabled={isLast} onClick={() => onMove("down")}>
            <ChevronDown />
          </Button>
          <Button
            variant={open ? "secondary" : "ghost"}
            size="icon-sm"
            aria-label={`Modifier « ${label} »`}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            <Pencil />
          </Button>
          <Button variant="destructive" size="icon-sm" aria-label={`Supprimer « ${label} »`} onClick={onRemove}>
            <Trash2 />
          </Button>
        </div>
      </div>
      {open ? <MissionForm mission={mission} options={options} otherMissions={otherMissions} onChange={onChange} /> : null}
    </li>
  );
}
