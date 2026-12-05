"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import { createManagerFromForm } from "./actions";
import { Field, FormError, IdentityFields, SELECT_CLASS } from "./form-fields";
import type { TeamOption } from "./queries";

type Props = { teams: TeamOption[]; managerNames: Map<string, string>; onDone: () => void };

/** Manager : nom, e-mail et équipe dont il devient manager. */
export function CreateManagerForm({ teams, managerNames, onDone }: Props) {
  const [teamId, setTeamId] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const current = teams.find((t) => t.id === teamId)?.managerUserId;
  const replaced = current ? managerNames.get(current) : null;

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setError(null);
    startTransition(async () => {
      const result = await createManagerFromForm(form);
      if (!result.ok) return setError(result.error);
      toast.success(result.message);
      onDone();
    });
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-5">
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
        <IdentityFields prefix="m" />
        <Field id="m-poste" label="Poste (facultatif)">
          <Input id="m-poste" name="jobTitle" placeholder="Ex. : Responsable Data" />
        </Field>
        <Field id="m-equipe" label="Équipe dont il devient manager">
          <select id="m-equipe" name="teamId" required value={teamId} onChange={(e) => setTeamId(e.target.value)} className={SELECT_CLASS}>
            <option value="">Choisir une équipe</option>
            {teams.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
        </Field>
      </div>
      {replaced ? (
        <p className="text-sm text-muted-foreground">
          Il remplacera {replaced} comme manager de l&apos;équipe. Les parcours en cours restent chez leur manager actuel.
        </p>
      ) : null}
      <FormError error={error} />
      <div className="flex flex-wrap justify-end gap-2.5 pt-1">
        <Button type="button" variant="outline" onClick={onDone} disabled={pending} className="rounded-full px-5">
          Annuler
        </Button>
        <Button type="submit" disabled={pending} className="rounded-full px-5">
          {pending ? "Création..." : "Créer le manager"}
        </Button>
      </div>
    </form>
  );
}
