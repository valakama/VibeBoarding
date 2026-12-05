"use client";

import { useId, type ReactNode } from "react";

import { cn } from "@/lib/utils";

import type { Option } from "./types";

const CONTROL =
  "h-9 w-full min-w-0 rounded-lg border border-input bg-card px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

export function FieldLabel({ label, children, className }: { label: string; children: (id: string) => ReactNode; className?: string }) {
  const id = useId();
  return (
    <div className={cn("flex min-w-0 flex-col gap-1.5", className)}>
      <label htmlFor={id} className="text-xs font-semibold text-muted-foreground">
        {label}
      </label>
      {children(id)}
    </div>
  );
}

type SelectFieldProps = {
  label: string;
  value: string | null;
  options: Option[];
  onChange: (value: string | null) => void;
  /** Libellé du choix vide ; sans lui, une valeur est obligatoire. */
  emptyLabel?: string;
  className?: string;
};

export function SelectField({ label, value, options, onChange, emptyLabel, className }: SelectFieldProps) {
  return (
    <FieldLabel label={label} className={className}>
      {(id) => (
        <select id={id} className={CONTROL} value={value ?? ""} onChange={(e) => onChange(e.target.value || null)}>
          {emptyLabel !== undefined ? <option value="">{emptyLabel}</option> : null}
          {options.map((o) => (
            <option key={o.id} value={o.id}>
              {o.hint ? `${o.label} · ${o.hint}` : o.label}
            </option>
          ))}
        </select>
      )}
    </FieldLabel>
  );
}

type ChipsFieldProps = {
  label: string;
  selected: string[];
  options: Option[];
  onChange: (selected: string[]) => void;
  emptyText: string;
};

/** Choix multiple en pastilles cliquables (tags, sources, prérequis). */
export function ChipsField({ label, selected, options, onChange, emptyText }: ChipsFieldProps) {
  const toggle = (id: string) => onChange(selected.includes(id) ? selected.filter((s) => s !== id) : [...selected, id]);
  return (
    <fieldset className="flex min-w-0 flex-col gap-1.5">
      <legend className="mb-1.5 text-xs font-semibold text-muted-foreground">{label}</legend>
      {options.length === 0 ? <p className="text-sm text-muted-foreground">{emptyText}</p> : null}
      <div className="flex max-h-36 flex-wrap gap-1.5 overflow-y-auto">
        {options.map((o) => {
          const active = selected.includes(o.id);
          return (
            <button
              key={o.id}
              type="button"
              aria-pressed={active}
              onClick={() => toggle(o.id)}
              className={cn(
                "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                active ? "border-primary bg-primary text-primary-foreground" : "border-input bg-card hover:bg-muted",
              )}
            >
              {o.label}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
