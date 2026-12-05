import { Suspense } from "react";

import { PageHeader } from "@/components/vb/page-header";
import { AgendaWeekView } from "@/features/agenda/AgendaWeekView";
import { buildAgendaWeek, parseWeekParam } from "@/features/agenda/week";
import { loadWeekEvents } from "@/features/agenda/week-queries";
import { requireUser } from "@/lib/auth/session";
import { toIsoDate } from "@/lib/domain";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

const SUBTITLES: Record<string, string> = {
  onboardee: "Tes rendez-vous d'intégration, semaine par semaine.",
  manager: "Les rendez-vous de tes onboardés.",
  admin: "Les rendez-vous de tous les onboardés.",
};

async function Agenda({ searchParams }: { searchParams: SearchParams }) {
  const user = await requireUser();
  const { semaine } = await searchParams;
  const today = toIsoDate(new Date());
  const weekStart = parseWeekParam(typeof semaine === "string" ? semaine : undefined, today);
  const events = await loadWeekEvents(user, weekStart);

  return (
    <>
      <PageHeader title="Agenda" subtitle={SUBTITLES[user.role] ?? SUBTITLES.onboardee} />
      <AgendaWeekView week={buildAgendaWeek(events, { weekStart, today })} />
    </>
  );
}

export default function AgendaPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <Suspense fallback={null}>
      <Agenda searchParams={searchParams} />
    </Suspense>
  );
}
