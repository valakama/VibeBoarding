import { ThumbsDown, ThumbsUp } from "lucide-react";

import { StatusPill } from "@/components/vb/status-pill";

export type RecentFeedback = {
  id: string;
  useful: boolean;
  comment: string | null;
  missionTitle: string;
  onboardeeName: string;
  /** « 2 déc. » */
  dateLabel: string;
};

function UsefulPill({ useful }: { useful: boolean }) {
  const Icon = useful ? ThumbsUp : ThumbsDown;
  return (
    <StatusPill status={useful ? "done" : "late"} size="sm" className="gap-1">
      <Icon className="size-3" aria-hidden="true" />
      {useful ? "Utile" : "Pas utile"}
    </StatusPill>
  );
}

export function RecentFeedbackList({ items }: { items: readonly RecentFeedback[] }) {
  if (items.length === 0) return <p className="text-sm text-muted-foreground">Pas encore de retour de l&apos;équipe.</p>;
  return (
    <ul className="flex flex-col">
      {items.map((item) => (
        <li key={item.id} className="flex items-start gap-3 border-t py-3.5 first:border-t-0 first:pt-0">
          <UsefulPill useful={item.useful} />
          <span className="flex min-w-0 flex-1 flex-col gap-0.5">
            <strong className="font-semibold">{item.missionTitle}</strong>
            {item.comment ? <span className="text-sm">« {item.comment} »</span> : null}
            <span className="text-[13px] text-muted-foreground">
              {item.onboardeeName} · {item.dateLabel}
            </span>
          </span>
        </li>
      ))}
    </ul>
  );
}
