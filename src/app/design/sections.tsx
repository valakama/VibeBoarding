import { CalendarIcon, FileTextIcon } from "lucide-react";

import { Bado, BADO_STATES } from "@/components/bado/bado";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/vb/empty-state";
import { InitialsAvatar } from "@/components/vb/initials-avatar";
import { KpiTile } from "@/components/vb/kpi-tile";
import { PageHeader } from "@/components/vb/page-header";
import { PalettePicker } from "@/components/vb/palette-picker";
import { PersonCard } from "@/components/vb/person-card";
import { ProgressBar } from "@/components/vb/progress-bar";
import { SectionCard } from "@/components/vb/section-card";
import { StageStepper, type Stage } from "@/components/vb/stage-stepper";
import { StatusPill, type Status } from "@/components/vb/status-pill";
import { TagChip } from "@/components/vb/tag-chip";

const STAGES: Stage[] = [
  { period: "Avant l'arrivée", title: "Préparer ton arrivée", state: "done" },
  { period: "Semaine 1", title: "Découvrir Nébula", state: "current", detail: "En cours · 2 missions sur 4" },
  { period: "Semaines 2 à 3", title: "Première contribution", state: "upcoming" },
  { period: "Mois 2", title: "Autonomie", state: "upcoming" },
];

const STATUSES: Status[] = ["done", "progress", "late", "todo", "pending", "returned"];

export function FoundationSections() {
  return (
    <>
      <SectionCard title="Palettes" eyebrow="Préréglages">
        <PalettePicker />
        <p className="text-sm text-muted-foreground">
          Le choix est écrit dans le cookie <code>vb-palette</code> (<code>corail</code>, <code>lilas</code> ou{" "}
          <code>pierre</code>) et pose <code>data-palette</code> sur <code>&lt;html&gt;</code>.
        </p>
      </SectionCard>

      <SectionCard title="Typographie">
        <p className="font-heading text-4xl font-bold tracking-[-0.02em]">Unbounded, titres</p>
        <p>Plus Jakarta Sans, texte courant à 15 px : une phrase pour juger la lisibilité du corps de texte.</p>
        <p className="text-sm text-muted-foreground">Texte secondaire, 14 px.</p>
      </SectionCard>

      <SectionCard title="PageHeader" eyebrow="En-tête de page">
        <PageHeader
          className="rounded-xl bg-muted p-5"
          eyebrow="Jour 4 de ton intégration chez Nébula"
          title="Bonjour Michel"
          subtitle="Développeur front-end · Équipe Produit · Manager : Claire Petit"
        />
      </SectionCard>

    </>
  );
}

export function StatusSections() {
  return (
    <>
      <SectionCard title="StatusPill">
        <div className="flex flex-wrap gap-2">
          {STATUSES.map((status) => (
            <StatusPill key={status} status={status} />
          ))}
          <StatusPill status="late">3 en retard</StatusPill>
        </div>
      </SectionCard>

      <SectionCard title="ProgressBar">
        <ProgressBar value={33} label="Avancement" showValue />
        <ProgressBar value={58} label="Avancement" showValue size="sm" />
        <ProgressBar value={100} label="Avancement" showValue />
      </SectionCard>

      <SectionCard title="StageStepper">
        <div className="rounded-2xl bg-tint p-5">
          <StageStepper stages={STAGES} />
        </div>
      </SectionCard>

      <SectionCard title="KpiTile">
        <div className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-4">
          <KpiTile label="Onboardés actifs" value={4} />
          <KpiTile label="Missions terminées" value={23} suffix=" / 41" tone="done" />
          <KpiTile label="En cours" value={12} tone="progress" />
          <KpiTile label="En retard" value={6} tone="late" />
        </div>
      </SectionCard>

    </>
  );
}

export function PeopleSections() {
  return (
    <>
      <SectionCard title="InitialsAvatar">
        <div className="flex flex-wrap items-center gap-3">
          <InitialsAvatar name="Michel Durand" size="sm" />
          <InitialsAvatar name="Michel Durand" />
          <InitialsAvatar name="Amina Diallo" size="lg" />
          <InitialsAvatar name="Claire Petit" tone="brand" />
          <InitialsAvatar name="Karim Haddad" tone="neutral" />
        </div>
      </SectionCard>

      <SectionCard title="PersonCard">
        <div className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-3">
          <PersonCard name="Jeanne Morel" role="CEO" variant="tint" />
          <PersonCard name="Claire Petit" role="Resp. Produit" note="ta manager" variant="outline" />
          <PersonCard name="Karim Haddad" role="IT et Ops" />
          <PersonCard name="Sarah Benali" role="Design" note="ta référente" variant="muted" avatar />
        </div>
      </SectionCard>

      <SectionCard title="TagChip">
        <div className="flex flex-wrap gap-2">
          <TagChip>Personnel</TagChip>
          <TagChip tone="brand" icon={<FileTextIcon aria-hidden="true" />}>
            Notion · Setup poste dev
          </TagChip>
          <TagChip tone="success" dot>
            Google Calendar
          </TagChip>
          <TagChip tone="danger" icon={<CalendarIcon aria-hidden="true" />}>
            Échéance dépassée
          </TagChip>
        </div>
      </SectionCard>

      <SectionCard title="EmptyState">
        <EmptyState
          title="Rien de prévu pour l'instant"
          action={<Button variant="outline">Explorer le wiki</Button>}
        >
          Profites-en pour explorer le wiki.
        </EmptyState>
      </SectionCard>

      <SectionCard title="Bado" eyebrow="La mascotte, aux moments clés seulement">
        <ul className="grid list-none grid-cols-[repeat(auto-fit,minmax(130px,1fr))] gap-4 p-0">
          {BADO_STATES.map((state) => (
            <li key={state} className="flex flex-col items-center gap-2 rounded-xl bg-muted p-3 text-center">
              <Bado state={state} size={96} animated alt={`Bado, état ${state}`} />
              <code className="text-xs">{state}</code>
            </li>
          ))}
        </ul>
      </SectionCard>
    </>
  );
}
