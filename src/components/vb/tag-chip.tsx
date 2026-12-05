import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export type TagTone = "neutral" | "brand" | "success" | "danger";

const TONE_CLASSES: Record<TagTone, string> = {
  neutral: "bg-muted text-muted-foreground",
  brand: "bg-secondary text-secondary-foreground",
  success: "bg-status-done-bg text-status-done-fg",
  danger: "bg-status-late-bg text-status-late-fg",
};

type TagChipProps = {
  children: ReactNode;
  tone?: TagTone;
  /** Pastille de couleur devant le libellé (source connectée, type de mission…). */
  dot?: boolean;
  icon?: ReactNode;
  className?: string;
};

/** Étiquette : source (Notion, Google Calendar), type de mission, compétence… */
export function TagChip({ children, tone = "neutral", dot = false, icon, className }: TagChipProps) {
  return (
    <span
      data-tone={tone}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-[5px] text-xs font-semibold whitespace-nowrap [&_svg]:size-3.5",
        TONE_CLASSES[tone],
        className,
      )}
    >
      {dot ? <span aria-hidden="true" className="size-[7px] rounded-full bg-current" /> : null}
      {icon}
      {children}
    </span>
  );
}
