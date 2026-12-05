import Link from "next/link";

import { SectionCard } from "@/components/vb/section-card";
import { TagChip } from "@/components/vb/tag-chip";
import { cn } from "@/lib/utils";

import type { AgendaEventItem } from "./model";

export function AgendaCardView({ items }: { items: readonly AgendaEventItem[] }) {
  return (
    <SectionCard
      id="agenda"
      title="Agenda"
      action={
        <TagChip tone="success" dot>
          Google Calendar
        </TagChip>
      }
    >
      {items.length === 0 ? (
        <p className="text-sm text-muted-foreground">Aucun rendez-vous prévu pour le moment.</p>
      ) : (
        <ul className="m-0 flex list-none flex-col gap-3.5 p-0">
          {items.map((item) => (
            <li key={item.id} className="flex gap-3.5">
              <span
                className={cn(
                  "flex h-[60px] w-[54px] shrink-0 flex-col items-center justify-center rounded-xl",
                  item.isNext
                    ? "bg-secondary text-secondary-foreground"
                    : "bg-muted text-foreground",
                )}
              >
                <span className="text-[11px] font-bold">{item.weekday}</span>
                <span className="font-heading text-lg font-bold tabular-nums">
                  {item.dayOfMonth}
                </span>
              </span>
              <span className="flex min-w-0 flex-col gap-1">
                <span className="font-semibold">{item.title}</span>
                <span className="text-[13px] text-muted-foreground">{item.meta}</span>
                {item.mission ? (
                  <Link
                    href={item.mission.href}
                    className="text-xs font-semibold text-link hover:text-link-hover"
                  >
                    {item.mission.label}
                  </Link>
                ) : null}
              </span>
            </li>
          ))}
        </ul>
      )}
      <Link href="/agenda" className="mt-auto text-sm font-semibold text-link hover:text-link-hover">
        Ouvrir dans Google Calendar
      </Link>
    </SectionCard>
  );
}
