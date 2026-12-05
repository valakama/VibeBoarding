"use client";

import { useState } from "react";

import { cn } from "@/lib/utils";

import { LEARNING_PREFERENCES } from "./fields";

/** « Comment préfères-tu apprendre ? » : boutons à bascule, envoyés en champs cachés. */
export function LearningPreferences({ initial }: { initial: string[] }) {
  const [selected, setSelected] = useState(() => new Set(initial));

  function toggle(preference: string) {
    const next = new Set(selected);
    if (next.has(preference)) next.delete(preference);
    else next.add(preference);
    setSelected(next);
  }

  return (
    <div role="group" aria-labelledby="learning-label" className="flex flex-col gap-2.5">
      <span id="learning-label" className="text-[13px] font-semibold">
        Comment préfères-tu apprendre ? <span className="font-normal text-muted-foreground">Plusieurs choix possibles</span>
      </span>
      <div className="flex flex-wrap gap-2">
        {LEARNING_PREFERENCES.map((preference) => {
          const on = selected.has(preference);
          return (
            <button
              key={preference}
              type="button"
              aria-pressed={on}
              onClick={() => toggle(preference)}
              className={cn(
                "h-11 rounded-full border-2 px-[18px] text-sm font-semibold transition-colors",
                on ? "border-primary bg-primary text-primary-foreground" : "border-input bg-card hover:bg-muted",
              )}
            >
              {preference}
            </button>
          );
        })}
      </div>
      {[...selected].map((preference) => (
        <input key={preference} type="hidden" name="learningPreferences" value={preference} />
      ))}
    </div>
  );
}
