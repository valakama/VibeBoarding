"use client";

import { Pencil, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SectionCard } from "@/components/vb/section-card";

import { updatePersonAction } from "./actions";
import { CsvImportPanel } from "./CsvImportPanel";
import { filterOrgPeople, type OrgPerson, type OrgTeam } from "./model";

const DEFAULT_VISIBLE = 8;

function TeamAndManagerSelects({
  person,
  teams,
  people,
}: {
  person: OrgPerson;
  teams: readonly OrgTeam[];
  people: readonly OrgPerson[];
}) {
  return (
    <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="edit-equipe">Équipe</Label>
        <select
          id="edit-equipe"
          name="teamId"
          defaultValue={person.teamId ?? ""}
          className="h-10 rounded-xl border border-input bg-background px-3 text-sm"
        >
          <option value="">Direction / Hors équipe</option>
          {teams.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </select>
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="edit-manager">Manager</Label>
        <select
          id="edit-manager"
          name="managerPersonId"
          defaultValue={person.managerPersonId ?? ""}
          className="h-10 rounded-xl border border-input bg-background px-3 text-sm"
        >
          <option value="">Aucun</option>
          {people
            .filter((p) => p.id !== person.id)
            .map((p) => (
              <option key={p.id} value={p.id}>
                {p.fullName}
              </option>
            ))}
        </select>
      </div>
    </div>
  );
}

function EditPersonForm({
  person,
  teams,
  people,
  onClose,
}: {
  person: OrgPerson;
  teams: readonly OrgTeam[];
  people: readonly OrgPerson[];
  onClose: () => void;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(async () => {
      const res = await updatePersonAction({
        id: person.id,
        jobTitle: String(formData.get("jobTitle") ?? ""),
        teamId: String(formData.get("teamId") ?? "") || null,
        managerPersonId: String(formData.get("managerPersonId") ?? "") || null,
        contactTopicsRaw: String(formData.get("contactTopics") ?? ""),
      });
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      toast.success(`${person.fullName} mis à jour.`);
      onClose();
      router.refresh();
    });
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="edit-poste">Poste</Label>
        <Input id="edit-poste" name="jobTitle" defaultValue={person.jobTitle ?? ""} />
      </div>
      <TeamAndManagerSelects person={person} teams={teams} people={people} />
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="edit-sujets">Me contacter pour… (séparés par des virgules)</Label>
        <Input
          id="edit-sujets"
          name="contactTopics"
          placeholder="Ex. : Accès, Matériel, VPN"
          defaultValue={person.contactTopics.join(", ")}
        />
      </div>
      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="outline" onClick={onClose} className="rounded-full">
          Annuler
        </Button>
        <Button type="submit" disabled={isPending} className="rounded-full px-5">
          {isPending ? "Enregistrement…" : "Enregistrer"}
        </Button>
      </div>
    </form>
  );
}

function OrgDirectoryTable({
  visible,
  onEdit,
}: {
  visible: readonly OrgPerson[];
  onEdit: (person: OrgPerson) => void;
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[640px] border-collapse text-left text-sm">
        <thead>
          <tr className="border-b text-xs text-muted-foreground">
            <th className="py-2.5 pr-3">Nom</th>
            <th className="px-3 py-2.5">Poste</th>
            <th className="px-3 py-2.5">Équipe</th>
            <th className="px-3 py-2.5">Manager</th>
            <th className="px-3 py-2.5">Me contacter pour…</th>
            <th className="py-2.5 pl-3 text-right">Action</th>
          </tr>
        </thead>
        <tbody>
          {visible.map((person) => (
            <tr key={person.id} className="border-t">
              <td className="py-3 pr-3 font-semibold">{person.fullName}</td>
              <td className="px-3 py-3">{person.jobTitle ?? "—"}</td>
              <td className="px-3 py-3">{person.teamName ?? "Direction"}</td>
              <td className="px-3 py-3 text-muted-foreground">{person.managerName ?? "—"}</td>
              <td className="px-3 py-3 text-xs text-muted-foreground">
                {person.contactTopics.length > 0 ? person.contactTopics.join(", ") : "—"}
              </td>
              <td className="py-3 pl-3 text-right">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => onEdit(person)}
                  aria-label={`Modifier ${person.fullName}`}
                >
                  <Pencil className="size-3.5" aria-hidden="true" />
                  Modifier
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function AdminOrgManager({
  people,
  teams,
}: {
  people: readonly OrgPerson[];
  teams: readonly OrgTeam[];
}) {
  const [query, setQuery] = useState("");
  const [showAll, setShowAll] = useState(false);
  const [editing, setEditing] = useState<OrgPerson | null>(null);

  const filtered = filterOrgPeople(people, query);
  const visible = showAll || query.trim() ? filtered : filtered.slice(0, DEFAULT_VISIBLE);

  return (
    <div className="flex flex-col gap-6">
      <CsvImportPanel existingNames={people.map((p) => p.fullName)} />

      <SectionCard title="Annuaire de l'organigramme" className="gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-muted-foreground">
            Ce que voient les onboardés dans « Qui fait quoi » et l&apos;organigramme
          </p>
          <div className="relative w-full max-w-xs">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              type="search"
              aria-label="Filtrer les personnes"
              placeholder="Filtrer par nom ou sujet…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="rounded-full pl-9"
            />
          </div>
        </div>

        <OrgDirectoryTable visible={visible} onEdit={setEditing} />

        {!showAll && !query.trim() && filtered.length > DEFAULT_VISIBLE ? (
          <div>
            <Button
              type="button"
              variant="link"
              onClick={() => setShowAll(true)}
              className="px-0 font-semibold"
            >
              Voir les {filtered.length} personnes
            </Button>
          </div>
        ) : null}
      </SectionCard>

      <Dialog open={editing !== null} onOpenChange={(open) => !open && setEditing(null)}>
        <DialogContent className="rounded-3xl p-7 sm:max-w-[520px]">
          {editing ? (
            <>
              <DialogHeader>
                <DialogTitle className="font-heading text-lg font-bold">
                  Modifier {editing.fullName}
                </DialogTitle>
                <DialogDescription>
                  Ces informations apparaissent dans l&apos;organigramme et dans « Qui fait quoi ».
                </DialogDescription>
              </DialogHeader>
              <EditPersonForm
                person={editing}
                teams={teams}
                people={people}
                onClose={() => setEditing(null)}
              />
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}
