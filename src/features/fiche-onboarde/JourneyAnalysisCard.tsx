import type { ReactNode } from "react";

import { SectionCard } from "@/components/vb/section-card";

import { durationSentence, formatDay, plural, type JourneyAnalysis } from "./fiche";

function Column({ id, title, empty, children }: { id: string; title: string; empty: string; children: ReactNode[] }) {
  const items = children.filter(Boolean);
  return (
    <section aria-labelledby={id} className="flex flex-col gap-2.5 rounded-xl bg-muted/50 p-5">
      <h3 id={id} className="font-heading text-base font-bold">
        {title}
      </h3>
      {items.length === 0 ? (
        <p className="text-sm text-muted-foreground">{empty}</p>
      ) : (
        <ul className="flex list-disc flex-col gap-1.5 pl-5 text-sm">{items}</ul>
      )}
    </section>
  );
}

function withComment(title: string, comment: string | null): string {
  return comment ? `${title} : « ${comment} »` : title;
}

/** Analyse de fin de parcours, calculée sans IA. */
export function JourneyAnalysisCard({ analysis }: { analysis: JourneyAnalysis }) {
  const { wentWell, harder, duration } = analysis;
  return (
    <SectionCard title="Analyse du parcours" eyebrow="Bilan de fin de parcours">
      <div className="flex flex-col gap-5">
        {duration ? <p className="text-[15px] font-semibold">Durée : {durationSentence(duration)}</p> : null}
        <div className="grid gap-4 md:grid-cols-2">
          <Column id="analyse-bien" title="Ce qui a bien marché" empty="Pas assez de retours pour le dire.">
            {[
              wentWell.stagesOnTime.length > 0 ? (
                <li key="on-time">Étapes terminées dans les temps : {wentWell.stagesOnTime.join(", ")}</li>
              ) : null,
              ...wentWell.usefulMissions.map((m) => <li key={`useful-${m.title}`}>Jugée utile : {withComment(m.title, m.comment)}</li>),
            ]}
          </Column>
          <Column id="analyse-complique" title="Ce qui a été plus compliqué" empty="Rien à signaler : un parcours sans accroc.">
            {[
              ...harder.lateStages.map((s) => (
                <li key={`late-${s.title}`}>
                  {s.title} : {plural(s.lateMissions, "mission")} en retard (jusqu&apos;à {plural(s.maxLateDays, "jour")} ouvré{s.maxLateDays > 1 ? "s" : ""})
                </li>
              )),
              ...harder.blockedPeriods.map((p) => (
                <li key={`blocked-${p.from}`}>
                  {p.workingDays} jours ouvrés sans mission terminée, du {formatDay(p.from)} au {formatDay(p.to)}
                </li>
              )),
              ...harder.notUsefulMissions.map((m) => <li key={`not-useful-${m.title}`}>Jugée pas utile : {withComment(m.title, m.comment)}</li>),
            ]}
          </Column>
        </div>
      </div>
    </SectionCard>
  );
}
