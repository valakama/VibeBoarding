import { SectionCard } from "@/components/vb/section-card";
import { StatusPill } from "@/components/vb/status-pill";

import { onboardeeComments, type FicheStage } from "./fiche";

/** Commentaires laissés par l'onboardé sur ses missions. */
export function OnboardeeCommentsCard({ stages }: { stages: readonly FicheStage[] }) {
  const comments = onboardeeComments(stages);
  return (
    <SectionCard title="Ses commentaires">
      {comments.length === 0 ? (
        <p className="text-sm text-muted-foreground">Pas encore de commentaire sur les missions.</p>
      ) : (
        <ul aria-label="Commentaires de l'onboardé" className="flex flex-col">
          {comments.map((c) => (
            <li key={c.missionTitle} className="flex items-start gap-3.5 border-t py-3">
              <StatusPill status={c.useful ? "done" : "late"} size="sm">
                {c.useful ? "Utile" : "Pas utile"}
              </StatusPill>
              <span className="flex min-w-0 flex-col gap-0.5">
                <span>« {c.comment} »</span>
                <span className="text-[13px] text-muted-foreground">{c.missionTitle}</span>
              </span>
            </li>
          ))}
        </ul>
      )}
    </SectionCard>
  );
}
