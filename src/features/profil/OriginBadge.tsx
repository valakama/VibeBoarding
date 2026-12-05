import { cn } from "@/lib/utils";

import type { Badge } from "./fields";

export type BadgeView = Badge | { kind: "manager"; managerName: string | null };

const CLASSES: Record<BadgeView["kind"], string> = {
  cv: "bg-secondary text-secondary-foreground",
  verify: "bg-status-late-bg text-status-late-fg",
  todo: "bg-status-pending-bg text-status-pending-fg",
  manager: "bg-muted text-muted-foreground",
  none: "",
};

function labelOf(badge: BadgeView): string | null {
  switch (badge.kind) {
    case "cv":
      return "Depuis ton CV";
    case "verify":
      return "À vérifier";
    case "todo":
      return "À compléter";
    case "manager":
      return badge.managerName ? `Défini par ${badge.managerName}` : "Défini par ton manager";
    default:
      return null;
  }
}

/** Origine d'un champ du profil : CV, manager, à vérifier, à compléter. */
export function OriginBadge({ badge }: { badge: BadgeView }) {
  const label = labelOf(badge);
  if (!label) return null;
  return (
    <span
      data-origin={badge.kind}
      className={cn("rounded-full px-2 py-[3px] text-[11px] font-bold whitespace-nowrap", CLASSES[badge.kind])}
    >
      {label}
    </span>
  );
}
