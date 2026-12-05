import { HeartHandshake } from "lucide-react";

import { SectionCard } from "@/components/vb/section-card";

import type { TeamSupport } from "./stats";

function chartLabel(support: TeamSupport): string {
  const parts = support.teams.map((team) => `${team.name} ${team.averageProgress} %`);
  return `Avancement moyen par équipe : ${parts.join(", ")}`;
}

/** Avancement par équipe, dans l'ordre alphabétique : une aide pour savoir qui soutenir, pas un classement. */
export function TeamSupportChart({ support }: { support: TeamSupport }) {
  return (
    <SectionCard title="Avancement par équipe" className="gap-5">
      <p className="-mt-3 text-[13px] text-muted-foreground">
        Part moyenne du parcours réalisée, équipes par ordre alphabétique
      </p>
      {support.teams.length === 0 ? (
        <p className="text-sm text-muted-foreground">Aucun onboarding en cours.</p>
      ) : (
        <ul aria-label={chartLabel(support)} className="flex flex-col gap-3.5">
          {support.teams.map((team) => (
            <li key={team.name} className="grid grid-cols-[110px_minmax(0,1fr)_48px] items-center gap-3">
              <span className="flex flex-col">
                <strong className="text-sm font-semibold">{team.name}</strong>
                <span className="text-xs text-muted-foreground">
                  {team.onboardees} {team.onboardees > 1 ? "onboardés" : "onboardé"}
                </span>
              </span>
              <span className="h-[22px] rounded-md bg-muted" aria-hidden="true">
                <span className="block h-full rounded-md bg-chart-1" style={{ width: `${team.averageProgress}%` }} />
              </span>
              <strong className="text-right text-sm">{team.averageProgress} %</strong>
            </li>
          ))}
        </ul>
      )}
      {support.supportMessages.map((message) => (
        <p key={message} className="flex gap-3 rounded-2xl bg-muted p-3.5 text-sm leading-snug">
          <HeartHandshake className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
          <span>{message}</span>
        </p>
      ))}
    </SectionCard>
  );
}
