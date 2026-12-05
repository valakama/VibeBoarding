"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, Clock } from "lucide-react";

import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/vb/page-header";
import { ProgressBar } from "@/components/vb/progress-bar";
import { SectionCard } from "@/components/vb/section-card";
import { StatusPill } from "@/components/vb/status-pill";
import { TagChip } from "@/components/vb/tag-chip";
import { MISSION_DISPLAY_STATUS_LABELS, type MissionDisplayStatus } from "@/lib/domain";
import { cn } from "@/lib/utils";

import {
  filterParcoursMissions,
  type ParcoursFilters,
  type ParcoursMissionItem,
  type ParcoursObjectiveItem,
  type ParcoursPageViewModel,
  type ParcoursStageItem,
  type ParcoursTag,
} from "./model";

const KIND_TABS: { key: ParcoursFilters["kind"]; label: string }[] = [
  { key: "all", label: "Toutes" },
  { key: "personal", label: "Personnelles" },
  { key: "team", label: "Équipe" },
];

const STATUS_OPTIONS: MissionDisplayStatus[] = [
  "in_progress",
  "late",
  "todo",
  "submitted",
  "returned",
  "done",
];

function ObjectivesBlock({ objectives }: { objectives: readonly ParcoursObjectiveItem[] }) {
  if (objectives.length === 0) return null;
  return (
    <SectionCard title="Tes objectifs" eyebrow="Cap à 3 mois">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {objectives.map((obj) => (
          <div key={obj.id} className="flex flex-col gap-2.5 rounded-xl bg-muted p-4">
            <div className="flex items-center justify-between gap-2">
              <TagChip tone={obj.kind === "personal" ? "brand" : "neutral"}>{obj.kindLabel}</TagChip>
              <span className="text-xs font-semibold text-muted-foreground">
                {obj.total === 0 ? "Aucune mission liée" : `${obj.done} / ${obj.total}`}
              </span>
            </div>
            <p className="font-semibold">{obj.title}</p>
            <ProgressBar value={obj.percent} label={obj.title} showValue size="sm" />
          </div>
        ))}
      </div>
    </SectionCard>
  );
}

function FiltersBar({
  filters,
  tags,
  onChange,
}: {
  filters: ParcoursFilters;
  tags: readonly ParcoursTag[];
  onChange: (next: ParcoursFilters) => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <div role="group" aria-label="Filtrer par type" className="flex gap-1 rounded-full bg-card p-1 border border-border">
        {KIND_TABS.map((tab) => {
          const active = filters.kind === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              aria-pressed={active}
              onClick={() => onChange({ ...filters, kind: tab.key })}
              className={cn(
                "h-8 rounded-full px-3 text-xs font-semibold transition-colors",
                active ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <select
        aria-label="Filtrer par tag"
        value={filters.tagId}
        onChange={(e) => onChange({ ...filters, tagId: e.target.value })}
        className="h-10 rounded-full border border-border bg-card px-3.5 text-xs font-semibold"
      >
        <option value="all">Tous les tags</option>
        {tags.map((t) => (
          <option key={t.id} value={t.id}>
            {t.label}
          </option>
        ))}
      </select>

      <select
        aria-label="Filtrer par statut"
        value={filters.status}
        onChange={(e) =>
          onChange({ ...filters, status: e.target.value as ParcoursFilters["status"] })
        }
        className="h-10 rounded-full border border-border bg-card px-3.5 text-xs font-semibold"
      >
        <option value="all">Tous les statuts</option>
        {STATUS_OPTIONS.map((st) => (
          <option key={st} value={st}>
            {MISSION_DISPLAY_STATUS_LABELS[st]}
          </option>
        ))}
      </select>
    </div>
  );
}

function StageCard({
  stage,
  missions,
}: {
  stage: ParcoursStageItem;
  missions: readonly ParcoursMissionItem[];
}) {
  return (
    <SectionCard
      eyebrow={stage.periodLabel}
      title={stage.title}
      action={
        <span className="text-xs font-semibold text-muted-foreground">
          {stage.done} / {stage.total} terminées
        </span>
      }
    >
      {stage.objective ? <p className="text-sm text-muted-foreground">{stage.objective}</p> : null}
      {missions.length === 0 ? (
        <p className="text-sm text-muted-foreground">Aucune mission correspondant aux filtres.</p>
      ) : (
        <ul className="m-0 list-none divide-y divide-separator p-0">
          {missions.map((m) => (
            <li key={m.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <div className="flex min-w-[220px] flex-1 flex-col gap-1.5">
                <Link
                  href={`/missions/${m.id}`}
                  className={cn(
                    "font-semibold hover:text-link",
                    m.status === "done" ? "text-muted-foreground line-through" : "text-foreground",
                  )}
                >
                  {m.status === "done" ? <Check className="mr-1.5 inline size-4 text-primary" aria-hidden="true" /> : null}
                  {m.title}
                </Link>
                <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                  <span>{m.kindLabel}</span>
                  {m.dueLabel ? (
                    <span className="inline-flex items-center gap-1">
                      <Clock className="size-3.5" aria-hidden="true" />
                      {m.dueLabel}
                    </span>
                  ) : null}
                  {m.tags.map((t) => (
                    <TagChip key={t.id}>{t.label}</TagChip>
                  ))}
                </div>
              </div>
              <StatusPill status={m.pillStatus} />
            </li>
          ))}
        </ul>
      )}
    </SectionCard>
  );
}

export function ParcoursView({ vm }: { vm: ParcoursPageViewModel }) {
  const [filters, setFilters] = useState<ParcoursFilters>({
    kind: "all",
    tagId: "all",
    status: "all",
  });

  const hasFilters = filters.kind !== "all" || filters.tagId !== "all" || filters.status !== "all";

  return (
    <>
      <PageHeader
        eyebrow={`${vm.progress.done} missions terminées sur ${vm.progress.total}`}
        title="Mon parcours"
        subtitle="Toutes tes étapes d'intégration, objectifs et missions"
        actions={
          <div className="rounded-2xl bg-tint px-5 py-3 text-tint-foreground">
            <span className="font-heading text-2xl font-extrabold tabular-nums">
              {vm.progress.percent} %
            </span>
          </div>
        }
      />

      <ObjectivesBlock objectives={vm.objectives} />

      <section id="missions" aria-label="Toutes les étapes et missions" className="flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <FiltersBar filters={filters} tags={vm.tags} onChange={setFilters} />
          {hasFilters ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setFilters({ kind: "all", tagId: "all", status: "all" })}
            >
              Réinitialiser
            </Button>
          ) : null}
        </div>

        <div className="flex flex-col gap-5">
          {vm.stages.map((stage) => (
            <StageCard
              key={stage.id}
              stage={stage}
              missions={filterParcoursMissions(stage.missions, filters)}
            />
          ))}
        </div>
      </section>
    </>
  );
}
