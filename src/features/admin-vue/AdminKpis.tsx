import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

import { AUTONOMY_TARGET_DAYS, type AdminKpis as AdminKpisData } from "./stats";

type TileProps = {
  label: string;
  value: ReactNode;
  hint: ReactNode;
  tone?: "highlight" | "plain";
  valueClassName?: string;
  hintClassName?: string;
};

function Tile({ label, value, hint, tone = "plain", valueClassName, hintClassName }: TileProps) {
  return (
    <div
      className={cn(
        "flex flex-col gap-1.5 rounded-[20px] p-5",
        tone === "highlight" ? "bg-tint text-tint-foreground" : "border bg-card",
      )}
    >
      <span className={cn("text-[13px] font-semibold", tone === "plain" && "text-muted-foreground")}>{label}</span>
      <span className={cn("font-heading text-[34px] leading-tight font-bold tracking-[-0.02em]", valueClassName)}>
        {value}
      </span>
      <span className={cn("text-[13px]", tone === "plain" && "text-muted-foreground", hintClassName)}>{hint}</span>
    </div>
  );
}

function formatDelta(delta: number | null, comparisonLabel: string): string {
  if (delta === null) return "Pas encore de point de comparaison";
  const sign = delta > 0 ? "+" : "";
  return `${sign}${delta} pts ${comparisonLabel}`;
}

function deltaClass(delta: number | null): string | undefined {
  if (delta === null || delta === 0) return undefined;
  return delta > 0 ? "font-semibold text-status-done-fg" : "font-semibold text-status-late-fg";
}

export function AdminKpis({ kpis }: { kpis: AdminKpisData }) {
  return (
    <section
      aria-label="Indicateurs globaux"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
    >
      <Tile
        tone="highlight"
        label="Onboardings en cours"
        value={kpis.activeCount}
        valueClassName="text-primary"
        hint={`dans ${kpis.teamCount} ${kpis.teamCount > 1 ? "équipes" : "équipe"}`}
      />
      <Tile
        label="Avancement moyen"
        value={kpis.averageProgress === null ? "—" : `${kpis.averageProgress} %`}
        hint={formatDelta(kpis.progressDelta, kpis.comparisonLabel)}
        hintClassName={deltaClass(kpis.progressDelta)}
      />
      <Tile
        label="Missions en retard"
        value={kpis.lateMissions}
        valueClassName="text-status-late-fg"
        hint={`sur ${kpis.totalMissions} missions`}
      />
      <Tile
        label="Délai moyen d'autonomie"
        value={kpis.autonomyDays === null ? "—" : `${kpis.autonomyDays} j`}
        hint={`objectif : ${AUTONOMY_TARGET_DAYS} jours`}
      />
    </section>
  );
}
