"use client";

import { AlertTriangle, MessageSquareQuote } from "lucide-react";
import { useSearchParams } from "next/navigation";

import { SectionCard } from "@/components/vb/section-card";
import { parsePeriod } from "@/features/admin-vue/stats";
import { cn } from "@/lib/utils";

import {
  problemMissionsStats,
  referentLoadStats,
  satisfactionStats,
  stageTimeStats,
  type QualityDataset,
} from "./stats";

function useAdminPeriod() {
  const params = useSearchParams();
  return parsePeriod(params.get("periode") ?? undefined);
}

export function StageTimeView({ data }: { data: QualityDataset }) {
  const period = useAdminPeriod();
  const { periods } = stageTimeStats(data.onboardings, period, data.today);
  const maxDays = Math.max(1, ...periods.map((p) => p.averageDays ?? 0));

  return (
    <SectionCard title="Temps moyen par période" className="gap-5">
      <p className="-mt-3 text-[13px] text-muted-foreground">
        Durée moyenne des étapes terminées · la période la plus longue est mise en avant
      </p>
      <ul aria-label="Temps moyen par période" className="flex flex-col gap-3.5">
        {periods.map((row) => {
          const width = row.averageDays === null ? 0 : Math.max(8, Math.round((row.averageDays / maxDays) * 100));
          return (
            <li key={row.period} className="grid grid-cols-[130px_minmax(0,1fr)_64px] items-center gap-3">
              <span className="flex flex-col">
                <strong className="text-sm font-semibold">{row.label}</strong>
                {row.slowest ? (
                  <span className="text-xs font-semibold text-destructive">Point de friction</span>
                ) : null}
              </span>
              <span className="h-[22px] rounded-md bg-muted" aria-hidden="true">
                {row.averageDays !== null ? (
                  <span
                    className={cn("block h-full rounded-md", row.slowest ? "bg-destructive" : "bg-chart-1")}
                    style={{ width: `${width}%` }}
                  />
                ) : null}
              </span>
              <strong className={cn("text-right text-sm tabular-nums", row.slowest && "text-destructive")}>
                {row.averageDays === null ? "—" : `${row.averageDays} j`}
              </strong>
            </li>
          );
        })}
      </ul>
    </SectionCard>
  );
}

export function SatisfactionView({ data }: { data: QualityDataset }) {
  const period = useAdminPeriod();
  const summary = satisfactionStats(data.feedbacks, period, data.today);

  return (
    <SectionCard title="Satisfaction des onboardés" className="gap-5">
      <p className="-mt-3 text-[13px] text-muted-foreground">
        Part des retours marqués « utile » ({summary.totalCount} retours agrégés et anonymes)
      </p>
      {summary.totalCount === 0 ? (
        <p className="text-sm text-muted-foreground">Aucun retour enregistré sur cette période.</p>
      ) : (
        <div className="flex flex-col gap-5">
          <div className="flex items-baseline gap-3">
            <strong className="font-heading text-3xl font-bold tabular-nums">
              {summary.overallRate} %
            </strong>
            <span className="text-sm text-muted-foreground">de missions jugées utiles</span>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div className="flex flex-col gap-2.5">
              <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Par mois
              </span>
              <ul aria-label="Satisfaction par mois" className="flex flex-col gap-2">
                {summary.byMonth.map((m) => (
                  <li key={m.month} className="grid grid-cols-[54px_minmax(0,1fr)_42px] items-center gap-2">
                    <span className="text-xs font-medium capitalize">{m.label}</span>
                    <span className="h-4 rounded bg-muted" aria-hidden="true">
                      <span className="block h-full rounded bg-chart-2" style={{ width: `${m.rate}%` }} />
                    </span>
                    <strong className="text-right text-xs tabular-nums">{m.rate} %</strong>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-col gap-2.5">
              <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Par équipe
              </span>
              <ul aria-label="Satisfaction par équipe" className="flex flex-col gap-2">
                {summary.byTeam.map((t) => (
                  <li key={t.teamName} className="grid grid-cols-[80px_minmax(0,1fr)_42px] items-center gap-2">
                    <span className="truncate text-xs font-medium">{t.teamName}</span>
                    <span className="h-4 rounded bg-muted" aria-hidden="true">
                      <span className="block h-full rounded bg-chart-1" style={{ width: `${t.rate}%` }} />
                    </span>
                    <strong className="text-right text-xs tabular-nums">{t.rate} %</strong>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </SectionCard>
  );
}

export function ProblemMissionsView({ data }: { data: QualityDataset }) {
  const period = useAdminPeriod();
  const rows = problemMissionsStats(data.feedbacks, period, data.today);

  return (
    <SectionCard title="Missions problématiques" className="gap-5">
      <p className="-mt-3 text-[13px] text-muted-foreground">
        Missions les plus souvent jugées « pas utile » · commentaires anonymes
      </p>
      {rows.length === 0 ? (
        <p className="text-sm text-muted-foreground">Aucune mission signalée comme peu utile sur cette période.</p>
      ) : (
        <ul aria-label="Missions problématiques" className="flex flex-col divide-y">
          {rows.map((row) => (
            <li key={row.title} className="flex flex-col gap-2 py-3.5 first:pt-0 last:pb-0">
              <div className="flex items-start justify-between gap-3">
                <span className="flex items-center gap-2 font-semibold text-sm">
                  <AlertTriangle className="size-4 shrink-0 text-destructive" aria-hidden="true" />
                  {row.title}
                </span>
                <span className="shrink-0 rounded-full bg-destructive/10 px-2.5 py-0.5 text-xs font-semibold text-destructive tabular-nums">
                  {row.notUsefulCount} pas utile ({row.notUsefulRate} %)
                </span>
              </div>
              {row.excerpts.map((excerpt) => (
                <p
                  key={excerpt}
                  className="flex items-start gap-2 rounded-xl bg-muted/70 px-3 py-2 text-xs text-muted-foreground"
                >
                  <MessageSquareQuote className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
                  <span>« {excerpt} »</span>
                </p>
              ))}
            </li>
          ))}
        </ul>
      )}
    </SectionCard>
  );
}

export function ReferentLoadView({ data }: { data: QualityDataset }) {
  const period = useAdminPeriod();
  const rows = referentLoadStats(data.referentMissions, period, data.today);
  const maxLoad = Math.max(1, ...rows.map((r) => r.missionCount));

  return (
    <SectionCard title="Charge des référents" className="gap-5">
      <p className="-mt-3 text-[13px] text-muted-foreground">
        Nombre de missions attribuées par référent sur la période
      </p>
      {rows.length === 0 ? (
        <p className="text-sm text-muted-foreground">Aucun référent sollicité sur cette période.</p>
      ) : (
        <ul aria-label="Charge des référents" className="flex flex-col gap-3">
          {rows.map((row) => (
            <li key={row.id} className="grid grid-cols-[140px_minmax(0,1fr)_72px] items-center gap-3">
              <span className="flex min-w-0 flex-col">
                <strong className="truncate text-sm font-semibold">{row.name}</strong>
                {row.jobTitle ? (
                  <span className="truncate text-xs text-muted-foreground">{row.jobTitle}</span>
                ) : null}
              </span>
              <span className="h-[20px] rounded-md bg-muted" aria-hidden="true">
                <span
                  className="block h-full rounded-md bg-chart-1"
                  style={{ width: `${Math.max(10, Math.round((row.missionCount / maxLoad) * 100))}%` }}
                />
              </span>
              <strong className="text-right text-xs tabular-nums">
                {row.missionCount} {row.missionCount > 1 ? "missions" : "mission"}
              </strong>
            </li>
          ))}
        </ul>
      )}
    </SectionCard>
  );
}
