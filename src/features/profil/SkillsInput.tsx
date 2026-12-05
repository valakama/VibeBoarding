"use client";

import { Plus, X } from "lucide-react";
import { useState, type KeyboardEvent } from "react";

import type { BadgeView } from "./OriginBadge";
import { FieldLabel } from "./ProfileField";

/** Compétences en puces retirables, avec « Ajouter ». Envoyées en champs cachés `skills`. */
export function SkillsInput({ initial, badge }: { initial: string[]; badge: BadgeView }) {
  const [skills, setSkills] = useState(initial);
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState("");

  function commit() {
    const skill = draft.trim();
    if (skill && !skills.some((s) => s.toLowerCase() === skill.toLowerCase())) setSkills([...skills, skill]);
    setDraft("");
    setAdding(false);
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter") {
      event.preventDefault();
      commit();
    }
    if (event.key === "Escape") {
      setDraft("");
      setAdding(false);
    }
  }

  return (
    <div className="flex flex-col gap-2.5">
      <FieldLabel badge={badge}>Compétences</FieldLabel>
      <ul aria-label="Compétences" className="m-0 flex list-none flex-wrap gap-2 p-0">
        {skills.map((skill) => (
          <li key={skill} className="flex items-center gap-1 rounded-full bg-muted py-1 pr-1 pl-3.5 text-sm font-medium">
            {skill}
            <input type="hidden" name="skills" value={skill} />
            <button
              type="button"
              aria-label={`Retirer ${skill}`}
              onClick={() => setSkills(skills.filter((s) => s !== skill))}
              className="grid size-8 place-items-center rounded-full text-muted-foreground hover:bg-background"
            >
              <X className="size-3.5" aria-hidden="true" />
            </button>
          </li>
        ))}
        <li>
          {adding ? (
            <input
              autoFocus
              aria-label="Nouvelle compétence"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={onKeyDown}
              onBlur={commit}
              placeholder="Ex. : Figma"
              className="h-10 w-44 rounded-full border border-input bg-background px-3.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
            />
          ) : (
            <button
              type="button"
              onClick={() => setAdding(true)}
              className="flex h-10 items-center gap-1 rounded-full border border-dashed border-muted-foreground px-3.5 text-sm font-semibold hover:bg-muted"
            >
              <Plus className="size-3.5" aria-hidden="true" />
              Ajouter
            </button>
          )}
        </li>
      </ul>
    </div>
  );
}
