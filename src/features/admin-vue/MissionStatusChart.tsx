import { SectionCard } from "@/components/vb/section-card";

import type { MissionBreakdown } from "./stats";

const SEGMENTS = [
  { key: "done", label: "Terminées", className: "bg-chart-1" },
  { key: "inProgress", label: "En cours", className: "bg-chart-3" },
  { key: "late", label: "En retard", className: "bg-status-late-fg" },
] as const;

function share(value: number, total: number): number {
  return total === 0 ? 0 : Math.round((value / total) * 100);
}

function kindSentence({ teamDonePercent, personalDonePercent }: MissionBreakdown): string | null {
  if (teamDonePercent === null && personalDonePercent === null) return null;
  // Espace insécable : « 88 % » ne se coupe jamais en fin de ligne.
  const team = teamDonePercent === null ? "aucune" : `${teamDonePercent} % terminées`;
  const personal = personalDonePercent === null ? "aucune" : `${personalDonePercent} %`;
  return `Missions d'équipe : ${team}. Missions personnelles : ${personal}.`;
}

export function MissionStatusChart({ breakdown, periodLabel }: { breakdown: MissionBreakdown; periodLabel: string }) {
  const sentence = kindSentence(breakdown);
  return (
    <SectionCard title="Statut des missions" className="gap-5">
      <p className="-mt-3 text-[13px] text-muted-foreground">
        {breakdown.total} missions des parcours de {periodLabel}
      </p>
      <div
        role="img"
        aria-label={SEGMENTS.map((s) => `${s.label} ${breakdown[s.key]}`).join(", ")}
        className="flex h-7 gap-[3px] overflow-hidden rounded-lg bg-muted"
      >
        {SEGMENTS.map((segment) => (
          <span
            key={segment.key}
            className={segment.className}
            style={{ width: `${share(breakdown[segment.key], breakdown.total)}%` }}
          />
        ))}
      </div>
      <ul className="flex flex-col gap-3">
        {SEGMENTS.map((segment) => (
          <li key={segment.key} className="flex items-center gap-2.5">
            <span className={`size-3 rounded-[3px] ${segment.className}`} aria-hidden="true" />
            <span className="flex-1">{segment.label}</span>
            <strong>{breakdown[segment.key]}</strong>
            <span className="w-11 text-right text-sm text-muted-foreground">
              {share(breakdown[segment.key], breakdown.total)} %
            </span>
          </li>
        ))}
      </ul>
      {sentence ? (
        <p className="flex gap-3 rounded-2xl bg-muted p-3.5 text-sm leading-snug">
          <span className="mt-[5px] size-2.5 shrink-0 rounded-full bg-primary" aria-hidden="true" />
          <span>{sentence}</span>
        </p>
      ) : null}
    </SectionCard>
  );
}
