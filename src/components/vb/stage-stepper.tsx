import { CheckIcon } from "lucide-react";

import { cn } from "@/lib/utils";

export type StageState = "done" | "current" | "upcoming";

export type Stage = {
  /** Période du parcours, ex. « Semaine 1 ». */
  period: string;
  title: string;
  state: StageState;
  /** Remplace le libellé par défaut, ex. « En cours · 2 missions sur 4 ». */
  detail?: string;
};

const DEFAULT_DETAIL: Record<StageState, string> = {
  done: "Terminé",
  current: "En cours",
  upcoming: "À venir",
};

const ITEM_CLASSES: Record<StageState, string> = {
  done: "bg-tint-soft text-tint-foreground",
  current: "bg-highlight text-highlight-foreground",
  upcoming: "bg-tint-soft text-tint-foreground",
};

const MUTED_CLASSES: Record<StageState, string> = {
  done: "text-tint-soft-foreground",
  current: "text-highlight-foreground/80",
  upcoming: "text-tint-soft-foreground",
};

const DETAIL_CLASSES: Record<StageState, string> = {
  done: "text-status-done-fg",
  current: "text-highlight-foreground",
  upcoming: "text-tint-soft-foreground",
};

function StageMarker({ state, index }: { state: StageState; index: number }) {
  if (state === "done") {
    return (
      <span className="grid size-[30px] place-items-center rounded-full bg-primary text-primary-foreground">
        <CheckIcon className="size-4" strokeWidth={2.6} aria-hidden="true" />
      </span>
    );
  }
  return (
    <span
      className={cn(
        "grid size-[30px] place-items-center rounded-full border-2 text-[13px] font-bold",
        state === "current" ? "border-highlight-foreground" : "border-tint-line text-tint-soft-foreground",
      )}
    >
      {index + 1}
    </span>
  );
}

/** Étapes du parcours (terminé / en cours / à venir), comme le bloc parcours de la planche Main. */
export function StageStepper({ stages, className }: { stages: Stage[]; className?: string }) {
  return (
    <ol
      aria-label="Étapes du parcours"
      className={cn("grid list-none grid-cols-[repeat(auto-fit,minmax(150px,1fr))] gap-3 p-0", className)}
    >
      {stages.map((stage, index) => (
        <li
          key={`${stage.period}-${stage.title}`}
          aria-current={stage.state === "current" ? "step" : undefined}
          className={cn("flex flex-col gap-2.5 rounded-xl p-[18px]", ITEM_CLASSES[stage.state])}
        >
          <StageMarker state={stage.state} index={index} />
          <span className={cn("text-xs", MUTED_CLASSES[stage.state])}>{stage.period}</span>
          <span className="font-semibold">{stage.title}</span>
          <span className={cn("text-[13px]", DETAIL_CLASSES[stage.state])}>
            {stage.detail ?? DEFAULT_DETAIL[stage.state]}
          </span>
        </li>
      ))}
    </ol>
  );
}
