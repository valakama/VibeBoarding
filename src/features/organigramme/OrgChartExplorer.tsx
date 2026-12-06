"use client";

import { Mail, Search, Users } from "lucide-react";
import { useState } from "react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { InitialsAvatar } from "@/components/vb/initials-avatar";
import { SectionCard } from "@/components/vb/section-card";

import { bioOf } from "./bios";
import { buildOrgHierarchy, filterOrgPeople, type OrgPerson } from "./model";

function PersonTile({
  person,
  highlight = false,
  onSelect,
}: {
  person: OrgPerson;
  highlight?: boolean;
  onSelect: (person: OrgPerson) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onSelect(person)}
      className={`flex items-start gap-3 rounded-2xl border p-3.5 text-left transition-colors hover:border-primary/50 ${
        highlight ? "border-primary/30 bg-secondary/40" : "border-border bg-card"
      }`}
    >
      <InitialsAvatar name={person.fullName} tone={highlight ? "brand" : "auto"} />
      <span className="flex min-w-0 flex-1 flex-col gap-1">
        <strong className="truncate text-sm font-semibold">{person.fullName}</strong>
        {person.jobTitle ? (
          <span className="truncate text-xs text-muted-foreground">{person.jobTitle}</span>
        ) : null}
        {person.contactTopics.length > 0 ? (
          <span className="mt-1 flex flex-wrap gap-1">
            {person.contactTopics.map((topic) => (
              <span
                key={topic}
                className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground"
              >
                {topic}
              </span>
            ))}
          </span>
        ) : null}
      </span>
    </button>
  );
}

function PersonDetailDialog({
  person,
  onClose,
}: {
  person: OrgPerson | null;
  onClose: () => void;
}) {
  const bio = person ? bioOf(person.fullName) : null;
  return (
    <Dialog open={person !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="rounded-3xl p-7 sm:max-w-[480px]">
        {person ? (
          <>
            <DialogHeader>
              <div className="flex items-center gap-3.5">
                <InitialsAvatar name={person.fullName} tone="brand" />
                <div>
                  <DialogTitle className="font-heading text-lg font-bold">
                    {person.fullName}
                  </DialogTitle>
                  <DialogDescription>
                    {person.jobTitle ?? "Membre"} · {person.teamName ?? "Direction"}
                  </DialogDescription>
                </div>
              </div>
            </DialogHeader>
            <div className="flex flex-col gap-4 pt-2 text-sm">
              {bio ? (
                <p data-testid="person-bio" className="leading-relaxed text-foreground">
                  {bio}
                </p>
              ) : null}
              {person.managerName ? (
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Users className="size-4 shrink-0" aria-hidden="true" />
                  <span>
                    Manager : <strong className="text-foreground">{person.managerName}</strong>
                  </span>
                </div>
              ) : null}
              {person.email ? (
                <a
                  href={`mailto:${person.email}`}
                  className="inline-flex w-fit items-center gap-2 font-medium text-link hover:underline"
                >
                  <Mail className="size-4 shrink-0" aria-hidden="true" />
                  {person.email}
                </a>
              ) : null}
              <div className="flex flex-col gap-2">
                <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Me contacter pour…
                </span>
                {person.contactTopics.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {person.contactTopics.map((topic) => (
                      <span
                        key={topic}
                        className="rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-secondary-foreground"
                      >
                        {topic}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-muted-foreground">Aucun sujet renseigné.</p>
                )}
              </div>
            </div>
          </>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

export function OrgChartExplorer({ people }: { people: readonly OrgPerson[] }) {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<OrgPerson | null>(null);
  const filtered = filterOrgPeople(people, query);
  const tree = buildOrgHierarchy(filtered);

  return (
    <div className="flex flex-col gap-6">
      <div className="relative max-w-md">
        <Search
          className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <Input
          type="search"
          aria-label="Rechercher dans l'organigramme"
          placeholder="Rechercher par nom, poste ou sujet (ex. accès)…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="rounded-full pl-10"
        />
      </div>

      {filtered.length === 0 ? (
        <SectionCard title="Aucun résultat">
          <p className="text-sm text-muted-foreground">
            Aucune personne ne correspond à « {query} ».
          </p>
        </SectionCard>
      ) : (
        <>
          {tree.leaders.length > 0 ? (
            <SectionCard title="Direction">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {tree.leaders.map((leader) => (
                  <PersonTile key={leader.id} person={leader} highlight onSelect={setSelected} />
                ))}
              </div>
            </SectionCard>
          ) : null}

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {tree.teams.map((group) => (
              <SectionCard key={group.teamName} title={`Équipe ${group.teamName}`}>
                <div className="flex flex-col gap-3">
                  {group.managers.map((mgr) => (
                    <PersonTile key={mgr.id} person={mgr} highlight onSelect={setSelected} />
                  ))}
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {group.members.map((member) => (
                      <PersonTile key={member.id} person={member} onSelect={setSelected} />
                    ))}
                  </div>
                </div>
              </SectionCard>
            ))}
          </div>
        </>
      )}

      <PersonDetailDialog person={selected} onClose={() => setSelected(null)} />
    </div>
  );
}
