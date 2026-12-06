"use client";

import { useEffect, useRef, type ReactNode } from "react";

import { Bado } from "@/components/bado/bado";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { TOTAL_TOUR_STEPS, useTour } from "./TourContext";
import { bubbleSideFor, tourTargetForStep, type BubbleSide, type TourTargetId } from "./tour";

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

// Mobile : bulle fixée en bas de l'écran. Ordinateur : bulle contre la carte visée, flèche vers elle.
const BUBBLE_POSITION: Record<BubbleSide, string> = {
  below: "md:top-full md:mt-3.5",
  above: "md:bottom-full md:mb-3.5",
};

const ARROW_POSITION: Record<BubbleSide, string> = {
  below: "md:-top-2 md:border-t md:border-l",
  above: "md:-bottom-2 md:border-b md:border-r",
};

// Place la carte sous la bulle quand celle-ci est au-dessus (ordinateur), en haut de l'écran sinon.
const SCROLL_MARGIN: Record<BubbleSide, string> = {
  below: "scroll-mt-4",
  above: "scroll-mt-4 md:scroll-mt-72",
};

export function VisiteGuidee({ side = "below" }: { side?: BubbleSide }) {
  const { isOpen, step, nextStep, closeTour } = useTour();

  if (!isOpen) return null;

  const current = TOUR_STEPS[Math.min(Math.max(step, 1), TOTAL_TOUR_STEPS) - 1];
  const isLast = step >= TOTAL_TOUR_STEPS;

  return (
    <div
      role="dialog"
      aria-label="Visite guidée"
      className={cn(
        "fixed inset-x-3 bottom-3 z-50 rounded-2xl border border-border bg-card p-5 text-card-foreground shadow-xl",
        "md:absolute md:inset-x-auto md:bottom-auto md:left-0 md:z-20 md:w-full md:max-w-[380px]",
        BUBBLE_POSITION[side],
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "hidden md:absolute md:left-10 md:block md:size-3.5 md:rotate-45 md:border-border md:bg-card",
          ARROW_POSITION[side],
        )}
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

function scrollBehavior(): ScrollBehavior {
  return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
}

/** Enveloppe une carte de l'accueil : la visite la vise, l'entoure et y accroche sa bulle. */
export function TourTarget({
  id,
  className,
  children,
}: {
  id: TourTargetId;
  className?: string;
  children: ReactNode;
}) {
  const { isOpen, step } = useTour();
  const ref = useRef<HTMLDivElement>(null);
  const isActive = isOpen && tourTargetForStep(step) === id;
  const side = bubbleSideFor(id);

  useEffect(() => {
    if (!isActive) return;
    const behavior = scrollBehavior();
    if (id === "parcours") {
      window.scrollTo({ top: 0, behavior });
      return;
    }
    ref.current?.scrollIntoView?.({ behavior, block: "start" });
  }, [isActive, id]);

  return (
    <div
      ref={ref}
      data-tour={id}
      data-tour-active={isActive ? "true" : undefined}
      className={cn(
        "relative rounded-3xl transition-shadow",
        SCROLL_MARGIN[side],
        isActive && "ring-2 ring-primary ring-offset-4 ring-offset-background",
        className,
      )}
    >
      {children}
      {isActive ? <VisiteGuidee side={side} /> : null}
    </div>
  );
}
