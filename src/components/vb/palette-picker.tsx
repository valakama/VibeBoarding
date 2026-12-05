"use client";

import { useSyncExternalStore } from "react";

import { cn } from "@/lib/utils";

import { DEFAULT_PALETTE, PALETTE_LABELS, PALETTES, parsePalette, setPalette } from "./palette";

/** Suit l'attribut data-palette de <html>, qu'il change ici ou ailleurs (menu de #8). */
function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-palette"] });
  return () => observer.disconnect();
}

const currentPalette = () => parsePalette(document.documentElement.getAttribute("data-palette"));
const serverPalette = () => DEFAULT_PALETTE;

/** Choix de la palette : pose data-palette sur <html> et écrit le cookie vb-palette. */
export function PalettePicker({ className }: { className?: string }) {
  const active = useSyncExternalStore(subscribe, currentPalette, serverPalette);

  return (
    <fieldset className={cn("flex flex-wrap gap-2", className)}>
      <legend className="sr-only">Palette de couleurs</legend>
      {PALETTES.map((palette) => (
        <label
          key={palette}
          className={cn(
            "flex cursor-pointer items-center gap-2.5 rounded-full border bg-card py-1.5 pr-4 pl-1.5 text-sm font-semibold transition-colors",
            "has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-ring/50",
            active === palette ? "border-primary" : "border-input hover:border-primary",
          )}
        >
          <input
            type="radio"
            name="vb-palette"
            value={palette}
            checked={active === palette}
            onChange={() => setPalette(palette)}
            className="sr-only"
          />
          {/* Pastille rendue dans la palette qu'elle représente : aucune couleur en dur. */}
          <span data-palette={palette} aria-hidden="true" className="flex -space-x-1.5">
            <span className="size-6 rounded-full border-2 border-card bg-tint" />
            <span className="size-6 rounded-full border-2 border-card bg-primary" />
            <span className="size-6 rounded-full border-2 border-card bg-highlight" />
          </span>
          {PALETTE_LABELS[palette]}
        </label>
      ))}
    </fieldset>
  );
}
