"use client";

import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { MissionKind, ValidationType } from "@/db/schema";
import { MISSION_KIND_LABELS } from "@/lib/domain";

import { ChipsField, FieldLabel, SelectField } from "./fields";
import type { DraftMission, DraftOptions, Option } from "./types";

const KIND_OPTIONS: Option[] = (["personal", "team"] as const).map((k) => ({ id: k, label: MISSION_KIND_LABELS[k] }));
const VALIDATION_OPTIONS: Option[] = [
  { id: "self", label: "Cochée par l'onboardé" },
  { id: "manager", label: "Validée par le manager" },
];

type MissionFormProps = {
  mission: DraftMission;
  options: DraftOptions;
  /** Autres missions du parcours, candidates comme prérequis. */
  otherMissions: Option[];
  onChange: (patch: Partial<DraftMission>) => void;
};

/** Champs d'une mission : réutilisé par #28 pour modifier un parcours en cours. */
export function MissionForm({ mission, options, otherMissions, onChange }: MissionFormProps) {
  return (
    <div className="flex flex-col gap-4">
      <FieldLabel label="Titre de la mission">
        {(id) => <Input id={id} value={mission.title} onChange={(e) => onChange({ title: e.target.value })} className="h-9 bg-card" />}
      </FieldLabel>
      <div className="grid gap-4 md:grid-cols-2">
        <FieldLabel label="Description">
          {(id) => (
            <Textarea id={id} value={mission.description} onChange={(e) => onChange({ description: e.target.value })} className="bg-card" />
          )}
        </FieldLabel>
        <FieldLabel label="Pourquoi cette mission">
          {(id) => <Textarea id={id} value={mission.why} onChange={(e) => onChange({ why: e.target.value })} className="bg-card" />}
        </FieldLabel>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <SelectField
          label="Type"
          value={mission.kind}
          options={KIND_OPTIONS}
          onChange={(v) => onChange({ kind: (v ?? "personal") as MissionKind })}
        />
        <SelectField
          label="Validation"
          value={mission.validationType}
          options={VALIDATION_OPTIONS}
          onChange={(v) => onChange({ validationType: (v ?? "self") as ValidationType })}
        />
        <SelectField
          label="Objectif rattaché"
          value={mission.objectiveId}
          options={options.objectives}
          emptyLabel="Aucun objectif"
          onChange={(v) => onChange({ objectiveId: v })}
        />
        <SelectField
          label="Référent"
          value={mission.referentPersonId}
          options={options.people}
          emptyLabel="Pas de référent"
          onChange={(v) => onChange({ referentPersonId: v })}
        />
        <FieldLabel label="Échéance">
          {(id) => (
            <Input
              id={id}
              type="date"
              value={mission.dueDate ?? ""}
              onChange={(e) => onChange({ dueDate: e.target.value || null })}
              className="h-9 bg-card"
            />
          )}
        </FieldLabel>
      </div>
      <ChipsField
        label="Tags"
        selected={mission.tagIds}
        options={options.tags}
        onChange={(tagIds) => onChange({ tagIds })}
        emptyText="Aucun tag d'équipe pour l'instant."
      />
      <ChipsField
        label="Prérequis"
        selected={mission.prerequisiteIds}
        options={otherMissions}
        onChange={(prerequisiteIds) => onChange({ prerequisiteIds })}
        emptyText="Aucune autre mission."
      />
      <ChipsField
        label="Sources rattachées"
        selected={mission.sourceItemIds}
        options={options.sources}
        onChange={(sourceItemIds) => onChange({ sourceItemIds })}
        emptyText="Aucune source connectée."
      />
    </div>
  );
}
