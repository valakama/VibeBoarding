import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";

import { ProgressBar } from "@/components/vb/progress-bar";
import { StageStepper } from "@/components/vb/stage-stepper";
import { StatusPill } from "@/components/vb/status-pill";

import type { ParcoursViewModel } from "./model";

export function ParcoursCard({ parcours }: { parcours?: ParcoursViewModel }) {
  if (!parcours) {
    return (
      <section
        id="parcours"
        aria-label="Parcours d'intégration"
        className="flex flex-col gap-2 rounded-3xl bg-tint p-7 text-tint-foreground"
      >
        <p className="text-xs font-semibold tracking-[0.06em] text-tint-accent uppercase">
          Ton parcours d&apos;intégration
        </p>
        <p className="text-sm text-tint-muted-foreground">Aucun parcours actif pour le moment.</p>
      </section>
    );
  }

  return (
    <section
      id="parcours"
      aria-label="Parcours d'intégration"
      className="flex flex-col gap-6 rounded-3xl bg-tint p-6 text-tint-foreground sm:p-8"
    >
      <div className="flex flex-wrap items-stretch gap-8 lg:gap-10">
        <div className="flex min-w-[260px] flex-1 flex-col gap-3.5">
          <p className="text-[13px] font-semibold tracking-[0.06em] text-tint-accent uppercase">
            Ton parcours d&apos;intégration
          </p>
          <p className="font-heading text-5xl leading-none font-extrabold tracking-[-0.03em] tabular-nums sm:text-[60px]">
            {parcours.percent} %
          </p>
          <p className="text-tint-muted-foreground">{parcours.doneLabel}</p>
          <ProgressBar
            value={parcours.percent}
            label="Avancement du parcours"
            trackClassName="bg-tint-soft"
          />
          <p className="flex items-center gap-2 text-[13px] text-tint-soft-foreground">
            <Sparkles className="size-4 shrink-0 text-tint-accent" aria-hidden="true" />
            <span>{parcours.aiCaption}</span>
          </p>
        </div>

        <div className="flex min-w-0 flex-[2] basis-[480px] flex-col justify-center">
          <StageStepper stages={parcours.stages} />
        </div>
      </div>

      {parcours.nextMission ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-tint-soft px-5 py-4">
          <div className="flex min-w-0 flex-col gap-1">
            <span className="text-xs font-semibold tracking-[0.04em] text-tint-accent uppercase">
              Prochaine mission recommandée
              {parcours.nextMission.periodLabel ? ` · ${parcours.nextMission.periodLabel}` : ""}
            </span>
            <Link
              href={`/missions/${parcours.nextMission.id}`}
              className="font-semibold text-tint-foreground underline-offset-4 hover:underline"
            >
              {parcours.nextMission.title}
            </Link>
          </div>
          <div className="flex items-center gap-3">
            <StatusPill
              status={parcours.nextMission.displayStatus === "returned" ? "returned" : "progress"}
            />
            <Link
              href={`/missions/${parcours.nextMission.id}`}
              className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover"
            >
              <span>Commencer</span>
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      ) : null}
    </section>
  );
}
