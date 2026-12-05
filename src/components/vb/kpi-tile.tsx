import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export type KpiTone = "neutral" | "done" | "progress" | "late";

const TILE_CLASSES: Record<KpiTone, string> = {
  neutral: "border-border bg-card",
  done: "border-border bg-card",
  progress: "border-border bg-card",
  late: "border-status-late-fg/20 bg-status-late-bg",
};

const VALUE_CLASSES: Record<KpiTone, string> = {
  neutral: "text-foreground",
  done: "text-status-done-fg",
  progress: "text-status-progress-fg",
  late: "text-status-late-fg",
};

type KpiTileProps = {
  label: string;
  value: ReactNode;
  /** Complément discret après la valeur, ex. « / 41 ». */
  suffix?: ReactNode;
  tone?: KpiTone;
  className?: string;
};

/** Indicateur chiffré des tableaux de bord (planche Manager). */
export function KpiTile({ label, value, suffix, tone = "neutral", className }: KpiTileProps) {
  return (
    <div data-tone={tone} className={cn("flex flex-col gap-1.5 rounded-xl border p-5", TILE_CLASSES[tone], className)}>
      <span className={cn("text-[13px] font-semibold", tone === "late" ? "text-status-late-fg" : "text-muted-foreground")}>
        {label}
      </span>
      <span className={cn("font-heading text-[32px] leading-tight font-bold tracking-[-0.02em]", VALUE_CLASSES[tone])}>
        {value}
        {suffix ? <span className="text-base font-semibold text-muted-foreground">{suffix}</span> : null}
      </span>
    </div>
  );
}
