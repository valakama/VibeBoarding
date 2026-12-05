import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { PageHeader } from "@/components/vb/page-header";
import { StatusPill } from "@/components/vb/status-pill";
import { dayNumber, formatDayNumber, type IsoDate } from "@/lib/domain";

import { formatDay, headerStatus, remindTarget } from "./fiche";
import type { Fiche } from "./load-fiche";
import { RemindButton } from "./RemindButton";

function eyebrow(fiche: Fiche, today: IsoDate): string | null {
  const day = fiche.arrivalDate && fiche.status !== "completed" ? formatDayNumber(dayNumber(fiche.arrivalDate, today)) : null;
  const parts = [day, fiche.teamName].filter(Boolean);
  return parts.length > 0 ? parts.join(" · ") : null;
}

/** En-tête de la fiche : identité, « Jour N », santé, et les actions du manager. */
export function FicheHeader({ fiche, today }: { fiche: Fiche; today: IsoDate }) {
  const missions = fiche.stages.flatMap((s) => s.missions);
  const status = headerStatus({ status: fiche.status, missions, activatedAt: fiche.activatedAt }, today);
  const target = fiche.status === "active" ? remindTarget(missions, today) : null;
  const subtitle = [fiche.jobTitle, fiche.arrivalDate ? `Arrivée : ${formatDay(fiche.arrivalDate)}` : null]
    .filter(Boolean)
    .join(" · ");

  return (
    <PageHeader
      eyebrow={eyebrow(fiche, today)}
      title={fiche.name}
      subtitle={
        <span className="flex flex-wrap items-center gap-2.5">
          <span>{subtitle}</span>
          <StatusPill status={status.pill}>{status.label}</StatusPill>
        </span>
      }
      actions={
        fiche.status === "completed" ? null : (
          <>
            <Link
              href={`/manager/onboardes/${fiche.id}/modifier`}
              className={buttonVariants({ variant: "outline", className: "h-11 rounded-full bg-card px-5 font-semibold" })}
            >
              Modifier le parcours
            </Link>
            {target ? <RemindButton missionId={target.id} missionTitle={target.title} /> : null}
          </>
        )
      }
    />
  );
}
