import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import type { AgendaWeek, WeekDay } from "./week";

function DayColumn({ day }: { day: WeekDay }) {
  const headingId = `agenda-${day.date}`;
  return (
    <section
      aria-labelledby={headingId}
      className={cn("flex flex-col gap-2.5 rounded-2xl border bg-card p-4", day.isToday && "border-primary ring-1 ring-primary")}
    >
      <div className="flex items-center justify-between gap-2">
        <h3 id={headingId} className="text-sm font-bold">
          {day.label}
        </h3>
        {day.isToday ? <span className="rounded-full bg-primary px-2 py-0.5 text-[11px] font-bold text-primary-foreground">Aujourd&apos;hui</span> : null}
      </div>
      {day.events.length === 0 ? (
        <p className="text-[13px] text-muted-foreground">Rien de prévu</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {day.events.map((event) => (
            <li key={event.id} className="flex flex-col gap-1 rounded-xl bg-muted/60 p-3">
              <span className="text-xs font-semibold text-primary">
                {event.time}
                {event.location ? ` · ${event.location}` : null}
              </span>
              <strong className="text-sm leading-snug font-semibold">{event.title}</strong>
              {event.onboardeeName ? <span className="text-xs text-muted-foreground">{event.onboardeeName}</span> : null}
              {event.mission ? (
                <Link href={event.mission.href} className="text-xs font-medium text-link hover:text-link-hover hover:underline">
                  Mission : {event.mission.label}
                </Link>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

const NAV_CLASS = "h-10 rounded-full bg-card px-3.5 font-semibold";

/** Vue semaine de `/agenda`, avec navigation d'une semaine à l'autre (`?semaine=`). */
export function AgendaWeekView({ week }: { week: AgendaWeek }) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-heading text-xl font-bold">{week.title}</h2>
        <nav aria-label="Changer de semaine" className="flex gap-2">
          <Link href={`/agenda?semaine=${week.previous}`} aria-label="Semaine précédente" className={buttonVariants({ variant: "outline", className: NAV_CLASS })}>
            <ChevronLeft className="size-4" aria-hidden="true" />
          </Link>
          <Link href="/agenda" className={buttonVariants({ variant: "outline", className: NAV_CLASS })}>
            Cette semaine
          </Link>
          <Link href={`/agenda?semaine=${week.next}`} aria-label="Semaine suivante" className={buttonVariants({ variant: "outline", className: NAV_CLASS })}>
            <ChevronRight className="size-4" aria-hidden="true" />
          </Link>
        </nav>
      </div>
      {week.count === 0 ? <p className="text-sm text-muted-foreground">Aucun rendez-vous cette semaine.</p> : null}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[repeat(auto-fit,minmax(170px,1fr))]">
        {week.days.map((day) => (
          <DayColumn key={day.date} day={day} />
        ))}
      </div>
    </div>
  );
}
