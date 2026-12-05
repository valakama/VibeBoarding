import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export type Status = "done" | "progress" | "late" | "todo" | "pending" | "returned";

export const STATUS_LABELS: Record<Status, string> = {
  done: "Terminée",
  progress: "En cours",
  late: "En retard",
  todo: "À venir",
  pending: "À valider",
  returned: "À reprendre",
};

const STATUS_CLASSES: Record<Status, string> = {
  done: "bg-status-done-bg text-status-done-fg",
  progress: "bg-status-progress-bg text-status-progress-fg",
  late: "bg-status-late-bg text-status-late-fg",
  todo: "bg-status-todo-bg text-status-todo-fg",
  pending: "bg-status-pending-bg text-status-pending-fg",
  returned: "bg-status-returned-bg text-status-returned-fg",
};

type StatusPillProps = {
  status: Status;
  /** Libellé à la place du libellé du statut, par exemple « 3 en retard ». */
  children?: ReactNode;
  size?: "md" | "sm";
  className?: string;
};

export function StatusPill({ status, children, size = "md", className }: StatusPillProps) {
  return (
    <span
      data-status={status}
      className={cn(
        "inline-flex shrink-0 items-center rounded-full text-xs font-bold whitespace-nowrap",
        size === "md" ? "px-[11px] py-[5px]" : "px-[9px] py-[3px]",
        STATUS_CLASSES[status],
        className,
      )}
    >
      {children ?? STATUS_LABELS[status]}
    </span>
  );
}
