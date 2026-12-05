"use client";

import { useTransition } from "react";
import Link from "next/link";
import { AlertTriangle, ArrowLeft, Calendar, Check, Clock, Mail, RotateCcw } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/vb/page-header";
import { PersonCard } from "@/components/vb/person-card";
import { SectionCard } from "@/components/vb/section-card";
import { StatusPill } from "@/components/vb/status-pill";
import { TagChip } from "@/components/vb/tag-chip";

import { DeliverableForm } from "./DeliverableForm";
import { MissionFeedbackCard } from "./MissionFeedbackCard";
import { SourcePreviewSheet } from "./SourcePreviewSheet";
import { toggleMissionCompletionAction } from "./actions";
import type { MissionDetailViewModel } from "./detail-model";

function PrerequisitesBanner({ items }: { items: MissionDetailViewModel["prerequisites"] }) {
  if (items.length === 0) return null;
  return (
    <div className="flex flex-col gap-2 rounded-2xl border border-destructive/30 bg-card p-4 text-sm">
      <p className="flex items-center gap-2 font-semibold text-destructive">
        <AlertTriangle className="size-4 shrink-0" aria-hidden="true" />
        Prérequis fortement recommandés (sans blocage)
      </p>
      <ul className="m-0 list-disc pl-5 text-muted-foreground">
        {items.map((p) => (
          <li key={p.id}>
            <Link href={`/missions/${p.id}`} className="font-medium text-link hover:underline">
              {p.title}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

function SelfActionCard({ detail }: { detail: MissionDetailViewModel }) {
  const [isPending, startTransition] = useTransition();
  const isDone = detail.status === "done";

  const handleToggle = () => {
    startTransition(async () => {
      const res = await toggleMissionCompletionAction(detail.id);
      toast.success(res.completed ? "Mission terminée !" : "Mission rouverte");
    });
  };

  return (
    <SectionCard title="Validation" eyebrow={detail.validationLabel}>
      <Button
        type="button"
        disabled={isPending}
        variant={isDone ? "outline" : "default"}
        onClick={handleToggle}
        className="self-start rounded-full px-6 font-semibold"
      >
        {isDone ? (
          <>
            <RotateCcw className="size-4" aria-hidden="true" />
            Rouvrir
          </>
        ) : (
          <>
            <Check className="size-4" aria-hidden="true" />
            Marquer comme terminée
          </>
        )}
      </Button>
    </SectionCard>
  );
}

function ManagerActionCard({ detail }: { detail: MissionDetailViewModel }) {
  return (
    <SectionCard title="Livrable" eyebrow={detail.validationLabel}>
      {detail.managerComment ? (
        <div className="rounded-xl bg-status-returned-bg p-3.5 text-sm text-status-returned-fg">
          <strong>Retour de ton manager :</strong> {detail.managerComment}
        </div>
      ) : null}

      {detail.canSubmit ? (
        <DeliverableForm
          missionId={detail.id}
          initialUrl={detail.deliverableUrl}
          initialNote={detail.deliverableNote}
        />
      ) : (
        <div className="flex flex-col gap-1.5 text-sm">
          {detail.deliverableUrl ? (
            <p>
              Lien déposé :{" "}
              <a
                href={detail.deliverableUrl}
                target="_blank"
                rel="noreferrer"
                className="font-medium text-link underline"
              >
                {detail.deliverableUrl}
              </a>
            </p>
          ) : null}
          {detail.deliverableNote ? (
            <p className="text-muted-foreground">Mot : « {detail.deliverableNote} »</p>
          ) : null}
        </div>
      )}
    </SectionCard>
  );
}

function ReferentAndEvents({ detail }: { detail: MissionDetailViewModel }) {
  return (
    <>
      {detail.referent ? (
        <SectionCard title="Référent de la mission" eyebrow="À contacter">
          <PersonCard
            name={detail.referent.fullName}
            role={detail.referent.jobTitle ?? ""}
            variant="muted"
            avatar
          />
          {detail.referent.topicsLabel ? (
            <p className="text-xs text-muted-foreground">
              Écris-lui pour : {detail.referent.topicsLabel}
            </p>
          ) : null}
          {detail.referent.email ? (
            <a
              href={`mailto:${detail.referent.email}`}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-link hover:text-link-hover"
            >
              <Mail className="size-4" aria-hidden="true" />
              {detail.referent.email}
            </a>
          ) : null}
        </SectionCard>
      ) : null}

      {detail.events.length > 0 ? (
        <SectionCard title="Rendez-vous liés" eyebrow="Agenda">
          <ul className="m-0 flex list-none flex-col gap-2.5 p-0 text-sm">
            {detail.events.map((ev) => (
              <li key={ev.id} className="flex flex-col gap-0.5 rounded-xl bg-muted p-3">
                <span className="font-semibold">{ev.title}</span>
                <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                  <Calendar className="size-3.5" aria-hidden="true" />
                  {ev.when}
                  {ev.location ? ` · ${ev.location}` : ""}
                </span>
              </li>
            ))}
          </ul>
        </SectionCard>
      ) : null}
    </>
  );
}

export function MissionDetailView({ detail }: { detail: MissionDetailViewModel }) {
  return (
    <>
      <Link
        href="/parcours"
        className="inline-flex items-center gap-1.5 self-start text-sm font-semibold text-link hover:text-link-hover"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Retour au parcours
      </Link>

      <PageHeader
        eyebrow={detail.stageLabel}
        title={detail.title}
        subtitle={detail.objectiveTitle ? `Objectif : ${detail.objectiveTitle}` : undefined}
        actions={<StatusPill status={detail.pillStatus} />}
      />

      <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
        <TagChip>{detail.kindLabel}</TagChip>
        {detail.tags.map((t) => (
          <TagChip key={t.id} tone="brand">
            {t.label}
          </TagChip>
        ))}
        {detail.dueLabel ? (
          <span className="inline-flex items-center gap-1.5">
            <Clock className="size-4" aria-hidden="true" />
            {detail.dueLabel}
          </span>
        ) : null}
      </div>

      <PrerequisitesBanner items={detail.prerequisites} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="flex flex-col gap-6 lg:col-span-2">
          <SectionCard title="À faire">
            <p className="text-sm leading-relaxed">
              {detail.description ?? "Aucune description détaillée."}
            </p>
            {detail.why ? (
              <div className="rounded-xl bg-tint-soft p-4 text-sm text-tint-foreground">
                <p className="text-xs font-bold tracking-wide text-tint-accent uppercase">
                  Pourquoi cette mission
                </p>
                <p className="mt-1">{detail.why}</p>
              </div>
            ) : null}
          </SectionCard>

          {detail.canToggleSelf ? <SelfActionCard detail={detail} /> : <ManagerActionCard detail={detail} />}

          {detail.canGiveFeedback ? (
            <MissionFeedbackCard missionId={detail.id} initialFeedback={detail.feedback} />
          ) : null}
        </div>

        <div className="flex flex-col gap-6">
          <SourcePreviewSheet sources={detail.sources} />
          <ReferentAndEvents detail={detail} />
        </div>
      </div>
    </>
  );
}
