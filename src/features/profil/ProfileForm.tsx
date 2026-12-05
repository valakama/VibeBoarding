"use client";

import { Sparkles } from "lucide-react";
import { useActionState, type ReactNode } from "react";

import { submitProfile, type ProfileActionState } from "./actions";
import { badgeFor, type ProfileField as Field, type ProfileValues, type StoredOrigins } from "./fields";
import { LearningPreferences } from "./LearningPreferences";
import { INPUT_CLASSES, ProfileField } from "./ProfileField";
import { SkillsInput } from "./SkillsInput";

export type ProfileFormProps = {
  values: ProfileValues;
  origins: StoredOrigins;
  jobTitle: string;
  teamName: string;
  managerName: string | null;
};

const INITIAL_STATE: ProfileActionState = { error: null, savedAt: null };

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="m-0 flex flex-col gap-5 rounded-3xl border bg-card p-7">
      <legend className="float-left p-0 font-heading text-lg font-semibold">{title}</legend>
      {children}
    </fieldset>
  );
}

function IdentitySection({ values, origins, jobTitle, teamName, managerName }: ProfileFormProps) {
  const badge = (field: Field) => badgeFor(field, values, origins);
  const manager = { kind: "manager" as const, managerName };
  return (
    <Section title="Identité">
      <div className="grid gap-x-5 gap-y-4 sm:grid-cols-2">
        <ProfileField id="f-prenom" name="firstName" label="Prénom" badge={badge("firstName")} defaultValue={values.firstName} />
        <ProfileField id="f-nom" name="lastName" label="Nom" badge={badge("lastName")} defaultValue={values.lastName} />
        <ProfileField id="f-poste" label="Poste chez Nébula" badge={manager} defaultValue={jobTitle} readOnly />
        <ProfileField id="f-equipe" label="Équipe" badge={manager} defaultValue={teamName} readOnly />
        <ProfileField id="f-ville" name="city" label="Ville" badge={badge("city")} defaultValue={values.city} />
        <ProfileField
          id="f-langues"
          name="languages"
          label="Langues"
          badge={badge("languages")}
          defaultValue={values.languages.join(", ")}
          placeholder="Ex. : Français, anglais (C1)"
        />
      </div>
    </Section>
  );
}

function CareerSection({ values, origins }: Pick<ProfileFormProps, "values" | "origins">) {
  const badge = (field: Field) => badgeFor(field, values, origins);
  return (
    <Section title="Parcours professionnel">
      <div className="grid gap-x-5 gap-y-4 sm:grid-cols-2">
        <ProfileField
          id="f-xp"
          name="yearsOfExperience"
          label="Années d'expérience"
          badge={badge("yearsOfExperience")}
          defaultValue={values.yearsOfExperience === null ? "" : `${values.yearsOfExperience} ans`}
          placeholder="Ex. : 5 ans"
        />
        <ProfileField id="f-formation" name="education" label="Formation" badge={badge("education")} defaultValue={values.education} />
      </div>
      <ProfileField
        id="f-dernier"
        name="lastPosition"
        label="Dernier poste"
        badge={badge("lastPosition")}
        defaultValue={values.lastPosition}
        placeholder="Ex. : Développeur front-end · Studio Kawa · 2021 – 2025"
      />
      <SkillsInput initial={values.skills} badge={badge("skills")} />
    </Section>
  );
}

function NeedsSection({ values }: Pick<ProfileFormProps, "values">) {
  return (
    <Section title="Tes besoins">
      <LearningPreferences initial={values.learningPreferences} />
      <div className="flex flex-col gap-1.5">
        <label htmlFor="f-objectifs" className="text-[13px] font-semibold">
          Tes objectifs pour tes trois premiers mois
        </label>
        <textarea
          id="f-objectifs"
          name="threeMonthGoals"
          rows={3}
          defaultValue={values.threeMonthGoals}
          placeholder="Ex. : comprendre l'architecture du produit, livrer une fonctionnalité de bout en bout…"
          className={`${INPUT_CLASSES} h-auto resize-y py-3`}
        />
      </div>
    </Section>
  );
}

/** Formulaire du profil : trois sections, « Enregistrer le brouillon » et « Valider et générer mon parcours ». */
export function ProfileForm(props: ProfileFormProps) {
  const [state, action, pending] = useActionState(submitProfile, INITIAL_STATE);
  return (
    <form action={action} className="flex min-w-0 flex-[2_1_560px] flex-col gap-5">
      <IdentitySection {...props} />
      <CareerSection values={props.values} origins={props.origins} />
      <NeedsSection values={props.values} />
      <div className="flex flex-wrap items-center justify-end gap-3">
        <p role="status" className="mr-auto text-sm text-muted-foreground">
          {state.error ?? (state.savedAt && !pending ? "Brouillon enregistré." : "")}
        </p>
        <button
          type="submit"
          name="intent"
          value="draft"
          disabled={pending}
          className="h-[52px] rounded-full border border-input bg-card px-[22px] font-semibold hover:bg-muted disabled:opacity-60"
        >
          Enregistrer le brouillon
        </button>
        <button
          type="submit"
          name="intent"
          value="validate"
          disabled={pending}
          className="flex h-[52px] items-center gap-2.5 rounded-full bg-primary px-[26px] font-semibold text-primary-foreground hover:bg-primary-hover disabled:opacity-60"
        >
          <Sparkles className="size-4" aria-hidden="true" />
          Valider et générer mon parcours
        </button>
      </div>
    </form>
  );
}
