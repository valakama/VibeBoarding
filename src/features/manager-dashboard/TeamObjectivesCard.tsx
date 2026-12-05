import { SectionCard } from "@/components/vb/section-card";

import type { ObjectiveProgress } from "./dashboard";

export function TeamObjectivesCard({ objectives }: { objectives: readonly ObjectiveProgress[] }) {
  return (
    <SectionCard title="Objectifs d'équipe">
      {objectives.length === 0 ? (
        <p className="text-sm text-muted-foreground">Aucun objectif d&apos;équipe pour l&apos;instant.</p>
      ) : (
        <>
          <ul className="flex flex-col divide-y">
            {objectives.map((objective) => (
              <li key={objective.id} className="flex items-center justify-between gap-4 py-3 first:pt-0">
                <span className="font-medium">{objective.title}</span>
                <span className="font-heading text-lg font-bold tabular-nums">
                  {objective.reached}/{objective.total}
                </span>
              </li>
            ))}
          </ul>
          <p className="text-[13px] text-muted-foreground">Nombre d&apos;onboardés ayant atteint l&apos;objectif.</p>
        </>
      )}
    </SectionCard>
  );
}
