"use client";

import { useRouter } from "next/navigation";
import { useId } from "react";

import { PERIOD_OPTIONS, type AdminPeriod } from "./stats";

/** Sélecteur « Période » de l'en-tête : la période vit dans l'URL (`?periode=`). */
export function PeriodSelect({ period }: { period: AdminPeriod }) {
  const router = useRouter();
  const id = useId();
  const current = PERIOD_OPTIONS.find((option) => option.period === period)?.value;

  return (
    <label
      htmlFor={id}
      className="flex h-11 items-center gap-2 rounded-full border bg-card pr-1.5 pl-4 text-sm font-semibold"
    >
      Période
      <select
        id={id}
        value={current}
        onChange={(event) => router.push(`/admin?periode=${event.target.value}`)}
        className="h-9 rounded-full border-0 bg-transparent font-semibold text-foreground"
      >
        {PERIOD_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}
