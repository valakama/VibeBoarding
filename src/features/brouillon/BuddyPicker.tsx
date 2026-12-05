"use client";

import { InitialsAvatar } from "@/components/vb/initials-avatar";
import { SectionCard } from "@/components/vb/section-card";

import { SelectField } from "./fields";
import type { Option } from "./types";

type BuddyPickerProps = {
  buddyPersonId: string | null;
  people: Option[];
  onChange: (personId: string | null) => void;
};

/** Buddy principal proposé par l'IA, modifiable parmi l'organigramme. */
export function BuddyPicker({ buddyPersonId, people, onChange }: BuddyPickerProps) {
  const buddy = people.find((p) => p.id === buddyPersonId);
  return (
    <SectionCard eyebrow="Proposé par l'IA" title="Buddy principal">
      <div className="flex flex-wrap items-end gap-4">
        <div className="flex min-w-0 items-center gap-3">
          {buddy ? <InitialsAvatar name={buddy.label} /> : null}
          <div className="min-w-0">
            <p className="font-semibold">{buddy?.label ?? "Aucun buddy"}</p>
            {buddy?.hint ? <p className="text-sm text-muted-foreground">{buddy.hint}</p> : null}
          </div>
        </div>
        <SelectField
          label="Changer de buddy"
          value={buddyPersonId}
          options={people}
          emptyLabel="Pas de buddy"
          onChange={onChange}
          className="w-full sm:ml-auto sm:w-80"
        />
      </div>
    </SectionCard>
  );
}
