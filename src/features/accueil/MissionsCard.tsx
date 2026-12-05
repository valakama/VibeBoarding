"use client";

import { useOptimistic, useState, useTransition } from "react";
import Link from "next/link";
import { AlertTriangle, Check, Clock, FileText, Lock } from "lucide-react";
import { toast } from "sonner";

import { SectionCard } from "@/components/vb/section-card";
import { StatusPill } from "@/components/vb/status-pill";
import { cn } from "@/lib/utils";

import { toggleSelfMissionAction } from "./actions";
import { filterMissions, type AccueilMissionItem, type MissionTab } from "./model";

const TABS: { key: MissionTab; label: string }[] = [
  { key: "all", label: "Toutes" },
  { key: "personal", label: "Personnelles" },
  { key: "team", label: "Équipe" },
];

function MissionCheckbox({
  item,
  disabled,
  onToggle,
}: {
  item: AccueilMissionItem;
  disabled: boolean;
  onToggle: () => void;
}) {
  const isDone = item.status === "done";
  if (!item.canToggleSelf) {
    return (
      <span
        aria-hidden="true"
        title="Validation par le manager"
        className={cn(
          "mt-0.5 grid size-[26px] shrink-0 place-items-center rounded-lg border-2",
          isDone
            ? "border-primary bg-primary text-primary-foreground"
            : "border-border bg-muted text-muted-foreground",
        )}
      >
        {isDone ? <Check className="size-3.5" strokeWidth={3} /> : <Lock className="size-3" />}
      </span>
    );
  }

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onToggle}
      aria-label={
        isDone
          ? `Marquer « ${item.title} » comme non terminée`
          : `Marquer « ${item.title} » comme terminée`
      }
      aria-pressed={isDone}
      className={cn(
        "mt-0.5 grid size-[26px] shrink-0 place-items-center rounded-lg border-2 transition-colors",
        isDone
          ? "border-primary bg-primary text-primary-foreground"
          : "border-input bg-card text-transparent hover:border-primary",
      )}
    >
      {isDone ? <Check className="size-3.5" strokeWidth={3} aria-hidden="true" /> : null}
    </button>
  );
}

function MissionRow({
  item,
  disabled,
  onToggle,
}: {
  item: AccueilMissionItem;
  disabled: boolean;
  onToggle: (item: AccueilMissionItem) => void;
}) {
  const isDone = item.status === "done";

  return (
    <li className="flex flex-wrap items-start gap-3.5 border-t border-separator py-4 first:border-t-0 first:pt-1">
      <MissionCheckbox item={item} disabled={disabled} onToggle={() => onToggle(item)} />

      <div className="flex min-w-[200px] flex-1 flex-col gap-2">
        <Link
          href={`/missions/${item.id}`}
          className={cn(
            "font-semibold transition-colors hover:text-link",
            isDone ? "text-muted-foreground line-through" : "text-foreground",
          )}
        >
          {item.title}
        </Link>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[13px] text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <span
              aria-hidden="true"
              className={cn(
                "size-2 rounded-full",
                item.kind === "personal" ? "bg-primary" : "bg-foreground",
              )}
            />
            {item.kindLabel}
          </span>

          {item.dueLabel ? (
            <span className="inline-flex items-center gap-1.5">
              <Clock className="size-3.5" aria-hidden="true" />
              {item.dueLabel}
            </span>
          ) : null}

          {item.sources.map((src) => (
            <Link
              key={src.id}
              href={src.href}
              className="inline-flex items-center gap-1.5 font-medium text-link hover:text-link-hover"
            >
              <FileText className="size-3.5" aria-hidden="true" />
              {src.label}
            </Link>
          ))}
        </div>

        {item.prerequisiteWarnings.map((warning) => (
          <p
            key={warning}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-destructive"
          >
            <AlertTriangle className="size-3.5 shrink-0" aria-hidden="true" />
            <span>{warning}</span>
          </p>
        ))}
      </div>

      <div className="flex shrink-0 items-center gap-2">
        {item.needsDeliverable ? (
          <Link
            href={`/missions/${item.id}`}
            className="rounded-full border border-input bg-card px-3 py-1 text-xs font-semibold text-foreground transition-colors hover:border-primary hover:text-primary"
          >
            Déposer le livrable
          </Link>
        ) : null}
        <StatusPill status={item.pillStatus} />
      </div>
    </li>
  );
}

function FilterTabs({
  activeTab,
  onChange,
}: {
  activeTab: MissionTab;
  onChange: (tab: MissionTab) => void;
}) {
  return (
    <div
      role="group"
      aria-label="Filtrer les missions"
      className="flex gap-1 rounded-full bg-muted p-1"
    >
      {TABS.map((tab) => {
        const active = activeTab === tab.key;
        return (
          <button
            key={tab.key}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(tab.key)}
            className={cn(
              "h-9 rounded-full px-2.5 text-sm font-semibold transition-colors sm:px-3.5",
              active
                ? "bg-primary text-primary-foreground"
                : "bg-transparent text-muted-foreground hover:text-foreground",
            )}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}

function applyOptimisticToggle(
  state: AccueilMissionItem[],
  update: { id: string; done: boolean },
): AccueilMissionItem[] {
  return state.map((m) =>
    m.id === update.id
      ? {
          ...m,
          status: update.done ? "done" : "todo",
          displayStatus: update.done ? "done" : "in_progress",
          pillStatus: update.done ? "done" : "progress",
        }
      : m,
  );
}

export function MissionsCard({
  initialMissions = [],
}: {
  initialMissions?: AccueilMissionItem[];
}) {
  const [optimisticMissions, setOptimisticMissions] = useOptimistic(
    initialMissions,
    applyOptimisticToggle,
  );
  const [activeTab, setActiveTab] = useState<MissionTab>("all");
  const [isPending, startTransition] = useTransition();

  const visibleMissions = filterMissions(optimisticMissions, activeTab);

  const handleToggle = (item: AccueilMissionItem) => {
    const nextDone = item.status !== "done";
    startTransition(async () => {
      setOptimisticMissions({ id: item.id, done: nextDone });
      try {
        const res = await toggleSelfMissionAction(item.id);
        if (res.completed) {
          toast.success("Bien joué ! Dis-nous si c'était utile", {
            description: (
              <Link href={`/missions/${item.id}`} className="font-semibold underline">
                Donner ton avis sur cette mission
              </Link>
            ),
          });
        }
      } catch {
        toast.error("Impossible de mettre à jour la mission.");
      }
    });
  };

  return (
    <SectionCard
      id="missions"
      title="Tes premières missions"
      action={<FilterTabs activeTab={activeTab} onChange={setActiveTab} />}
    >
      {visibleMissions.length === 0 ? (
        <p className="py-4 text-sm text-muted-foreground">
          Aucune mission dans cette catégorie pour le moment.
        </p>
      ) : (
        <ul className="m-0 list-none p-0">
          {visibleMissions.map((item) => (
            <MissionRow key={item.id} item={item} disabled={isPending} onToggle={handleToggle} />
          ))}
        </ul>
      )}
    </SectionCard>
  );
}
