import { TIME_ZONE } from "@/lib/domain";

export type AgendaEventInput = {
  id: string;
  title: string;
  startsAt: Date;
  endsAt: Date;
  location: string | null;
  mission: { id: string; title: string } | null;
};

export type AgendaEventItem = {
  id: string;
  weekday: string;
  dayOfMonth: string;
  isNext: boolean;
  title: string;
  meta: string;
  mission: { id: string; label: string; href: string } | null;
};

const WEEKDAY_FMT = new Intl.DateTimeFormat("fr-FR", {
  weekday: "short",
  timeZone: TIME_ZONE,
});

const DAY_FMT = new Intl.DateTimeFormat("fr-FR", {
  day: "numeric",
  timeZone: TIME_ZONE,
});

const TIME_FMT = new Intl.DateTimeFormat("fr-FR", {
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
  timeZone: TIME_ZONE,
});

function formatWeekday(date: Date): string {
  const raw = WEEKDAY_FMT.format(date).toUpperCase();
  return raw.endsWith(".") ? raw : `${raw}.`;
}

/** Formate les événements du calendrier pour `AgendaCard`. */
export function buildAgendaItems(events: readonly AgendaEventInput[]): AgendaEventItem[] {
  return events.map((event, index) => {
    const timeRange = `${TIME_FMT.format(event.startsAt)} – ${TIME_FMT.format(event.endsAt)}`;
    const meta = event.location ? `${timeRange} · ${event.location}` : timeRange;

    return {
      id: event.id,
      weekday: formatWeekday(event.startsAt),
      dayOfMonth: DAY_FMT.format(event.startsAt),
      isNext: index === 0,
      title: event.title,
      meta,
      mission: event.mission
        ? {
            id: event.mission.id,
            label: `Mission : ${event.mission.title}`,
            href: `/missions/${event.mission.id}`,
          }
        : null,
    };
  });
}
