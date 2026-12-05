"use client";

import { useState, type ReactNode } from "react";

import { cn } from "@/lib/utils";

type Tab = "current" | "completed";

type Props = {
  currentCount: number;
  completedCount: number;
  current: ReactNode;
  completed: ReactNode;
};

/** Filtre « En cours / Terminés » du tableau « Mes onboardés » (« En cours » par défaut). */
export function OnboardeesTabs({ currentCount, completedCount, current, completed }: Props) {
  const [tab, setTab] = useState<Tab>("current");
  const tabs: { key: Tab; label: string; count: number }[] = [
    { key: "current", label: "En cours", count: currentCount },
    { key: "completed", label: "Terminés", count: completedCount },
  ];

  return (
    <div className="flex flex-col gap-4">
      <div role="group" aria-label="Filtrer les onboardés" className="flex w-fit gap-1 rounded-full bg-muted p-1">
        {tabs.map(({ key, label, count }) => {
          const active = tab === key;
          return (
            <button
              key={key}
              type="button"
              aria-pressed={active}
              onClick={() => setTab(key)}
              className={cn(
                "inline-flex h-9 items-center gap-2 rounded-full px-3.5 text-sm font-semibold transition-colors",
                active ? "bg-primary text-primary-foreground" : "bg-transparent text-muted-foreground hover:text-foreground",
              )}
            >
              {label}
              <span
                className={cn(
                  "rounded-full px-1.5 text-xs",
                  active ? "bg-primary-foreground/20" : "bg-card text-foreground",
                )}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>
      {tab === "current" ? current : completed}
    </div>
  );
}
