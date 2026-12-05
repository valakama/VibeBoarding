"use client";

import { Mail } from "lucide-react";
import { useState, useTransition } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import { createOnboardeeFromAdminForm } from "./actions";
import { Field, FormError, IdentityFields, SELECT_CLASS } from "./form-fields";
import type { ManagerOption, TeamOption } from "./queries";

type Props = { teams: TeamOption[]; managers: ManagerOption[]; onDone: () => void };

type OptionSelectProps = {
  id: string;
  name: string;
  label: string;
  empty: string;
  value: string;
  options: { id: string; name: string }[];
  onChange: (value: string) => void;
};

function OptionSelect({ id, name, label, empty, value, options, onChange }: OptionSelectProps) {
  return (
    <Field id={id} label={label}>
      <select id={id} name={name} required value={value} onChange={(e) => onChange(e.target.value)} className={SELECT_CLASS}>
        <option value="">{empty}</option>
        {options.map((option) => (
          <option key={option.id} value={option.id}>
            {option.name}
          </option>
        ))}
      </select>
    </Field>
  );
}

function submitLabel(pending: boolean, invite: boolean) {
  if (pending) return "Création...";
  return invite ? "Créer et envoyer l'invitation" : "Créer le compte";
}

/** Onboardé : mêmes champs que la modale du manager (#13), plus le choix de l'équipe et du manager. */
export function CreateOnboardeeForm({ teams, managers, onDone }: Props) {
  const [teamId, setTeamId] = useState("");
  const [managerUserId, setManagerUserId] = useState("");
  const [invite, setInvite] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  // Les managers de l'équipe d'abord ; tous restent proposés.
  const sorted = [...managers].sort((a, b) => Number(b.teamId === teamId) - Number(a.teamId === teamId));

  const chooseTeam = (id: string) => {
    setTeamId(id);
    setManagerUserId(teams.find((t) => t.id === id)?.managerUserId ?? "");
  };

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setError(null);
    startTransition(async () => {
      const result = await createOnboardeeFromAdminForm(form);
      if (!result.ok) return setError(result.error);
      toast.success(result.invitationSent ? "Compte créé et invitation envoyée." : "Compte onboardé créé.");
      onDone();
    });
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-5">
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
        <IdentityFields prefix="o" />
        <Field id="o-poste" label="Poste">
          <Input id="o-poste" name="jobTitle" placeholder="Ex. : Account executive" required />
        </Field>
        <Field id="o-date" label="Date d'arrivée">
          <Input id="o-date" name="arrivalDate" type="date" required />
        </Field>
        <OptionSelect id="o-equipe" name="teamId" label="Équipe" empty="Choisir une équipe" value={teamId} options={teams} onChange={chooseTeam} />
        <OptionSelect
          id="o-manager"
          name="managerUserId"
          label="Manager"
          empty="Choisir un manager"
          value={managerUserId}
          options={sorted}
          onChange={setManagerUserId}
        />
        <Field id="o-cv" label="CV (facultatif, PDF 5 Mo max)" wide>
          <Input id="o-cv" name="cv" type="file" accept="application/pdf,.pdf" />
        </Field>
      </div>
      <label className="flex items-center gap-2.5 text-sm">
        <input
          type="checkbox"
          name="sendInvitation"
          checked={invite}
          onChange={(e) => setInvite(e.target.checked)}
          className="size-4 accent-primary"
        />
        Envoyer l&apos;invitation par e-mail dès la création
      </label>
      <FormError error={error} />
      <div className="flex flex-wrap justify-end gap-2.5 pt-1">
        <Button type="button" variant="outline" onClick={onDone} disabled={pending} className="rounded-full px-5">
          Annuler
        </Button>
        <Button type="submit" disabled={pending} className="rounded-full px-5">
          <Mail className="size-4" aria-hidden="true" />
          {submitLabel(pending, invite)}
        </Button>
      </div>
    </form>
  );
}
