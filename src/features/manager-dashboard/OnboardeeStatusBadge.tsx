import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { StatusPill, type Status } from "@/components/vb/status-pill";

import type { OnboardeeStatus } from "./dashboard";

const STATUS_DISPLAY: Record<Exclude<OnboardeeStatus, "draft_ready">, { pill: Status; label: string }> = {
  invited: { pill: "todo", label: "Invité · profil à faire" },
  profile_validated: { pill: "todo", label: "Profil validé" },
  generating: { pill: "progress", label: "Génération en cours" },
  on_track: { pill: "done", label: "Dans les temps" },
  late: { pill: "late", label: "En retard" },
  blocked: { pill: "returned", label: "Bloqué" },
  completed: { pill: "done", label: "Terminé" },
};

/** Statut d'un onboardé ; le brouillon à relire est un lien vers la relecture. */
export function OnboardeeStatusBadge({ id, status }: { id: string; status: OnboardeeStatus }) {
  if (status === "draft_ready") {
    return (
      <Link href={`/manager/onboardes/${id}/brouillon`} className={buttonVariants({ size: "sm", className: "rounded-full" })}>
        Brouillon à relire
      </Link>
    );
  }
  const { pill, label } = STATUS_DISPLAY[status];
  return (
    <StatusPill status={pill} size="sm">
      {label}
    </StatusPill>
  );
}
