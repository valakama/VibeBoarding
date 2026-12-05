"use client";

import { Bado } from "@/components/bado/bado";
import { Button } from "@/components/ui/button";

import { TOTAL_TOUR_STEPS, useTour } from "./TourContext";

const TOUR_STEPS = [
  {
    title: "Ton parcours",
    text: "Ici, tu vois où tu en es. Ton parcours a été généré à partir de ton profil et du contexte de Nébula.",
  },
  {
    title: "Tes missions",
    text: "Coche une mission quand elle est faite. Les missions « Équipe » sont partagées avec tes collègues.",
  },
  {
    title: "Ton agenda",
    text: "Les réunions liées à tes missions arrivent directement de ton Google Calendar.",
  },
  {
    title: "Qui fait quoi",
    text: "L’organigramme te dit à qui t’adresser, sans avoir à demander autour de toi.",
  },
] as const;

export function VisiteGuidee() {
  const { isOpen, step, nextStep, closeTour } = useTour();

  if (!isOpen) return null;

  const current = TOUR_STEPS[Math.min(Math.max(step, 1), TOTAL_TOUR_STEPS) - 1];
  const isLast = step >= TOTAL_TOUR_STEPS;

  return (
    <div
      role="dialog"
      aria-label="Visite guidée"
      className="relative z-20 mt-3.5 w-full max-w-[380px] rounded-2xl border border-border bg-card p-5 text-card-foreground shadow-xl md:absolute md:top-full md:left-8"
    >
      <span
        aria-hidden="true"
        className="hidden md:block md:absolute md:-top-2 md:left-10 md:size-3.5 md:rotate-45 md:border-t md:border-l md:border-border md:bg-card"
      />
      <div className="flex items-start gap-3">
        <Bado state="pointe" size={64} />
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <span className="text-xs font-bold tracking-[0.04em] text-primary uppercase">
            Visite guidée · {step}/{TOTAL_TOUR_STEPS}
          </span>
          <span className="font-heading text-[17px] font-semibold">{current.title}</span>
          <p className="text-sm leading-relaxed text-muted-foreground">{current.text}</p>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between gap-2">
        <Button type="button" variant="ghost" onClick={closeTour} className="h-10 px-2 font-semibold">
          Passer
        </Button>
        <Button
          type="button"
          onClick={nextStep}
          className="h-10 rounded-full px-5 font-semibold"
        >
          {isLast ? "C'est parti" : "Suivant"}
        </Button>
      </div>
    </div>
  );
}
