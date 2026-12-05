import { CheckCircle2 } from "lucide-react";

import { formatIsoDate } from "@/features/brouillon/draft";
import type { DraftMission } from "@/features/brouillon/types";

/** Mission terminée : visible, mais ni modifiable, ni déplaçable, ni supprimable. */
export function LockedMission({ mission }: { mission: DraftMission }) {
  return (
    <li aria-label={`Mission : ${mission.title}`} className="flex items-start gap-3 rounded-xl border border-dashed bg-muted/40 p-4">
      <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <p className="font-semibold text-muted-foreground">{mission.title}</p>
        <p className="text-xs text-muted-foreground">
          <span className="font-semibold">Terminée</span>
          {mission.dueDate ? ` · échéance du ${formatIsoDate(mission.dueDate)}` : null} · non modifiable
        </p>
      </div>
    </li>
  );
}
