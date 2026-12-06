import { Check } from "lucide-react";

import type { CurrentUser } from "@/lib/auth/session";
import { cn } from "@/lib/utils";

import { BrandLogo } from "./BrandLogo";
import { UserMenu } from "./UserMenu";

export type ArrivalStep = "connexion" | "profil" | "parcours";

type StepState = "done" | "current" | "upcoming";

const STEPS: { id: ArrivalStep; label: string }[] = [
  { id: "connexion", label: "Connexion" },
  { id: "profil", label: "Ton profil" },
  { id: "parcours", label: "Ton parcours" },
];

const STEP_CLASSES: Record<StepState, string> = {
  done: "bg-status-done-bg text-status-done-fg",
  current: "bg-primary text-primary-foreground",
  upcoming: "bg-muted text-muted-foreground",
};

const MARKER_CLASSES: Record<StepState, string> = {
  done: "",
  current: "bg-primary-foreground font-extrabold text-primary",
  upcoming: "border-[1.5px] border-muted-foreground",
};

function stateOf(index: number, currentIndex: number): StepState {
  if (index < currentIndex) return "done";
  return index === currentIndex ? "current" : "upcoming";
}

type ArrivalHeaderProps = {
  currentStep: ArrivalStep;
  /** Fourni : le menu profil (palette, déconnexion) s'affiche à droite. */
  user?: CurrentUser;
};

/** En-tête du parcours d'arrivée (planche Profil) : logo, étapes, aide et menu profil. */
export function ArrivalHeader({ currentStep, user }: ArrivalHeaderProps) {
  const currentIndex = STEPS.findIndex((step) => step.id === currentStep);

  return (
    <header className="flex flex-wrap items-center justify-between gap-4 border-b bg-card px-6 py-4 md:px-10">
      <BrandLogo />
      <ol aria-label="Étapes" className="m-0 flex list-none flex-wrap gap-2 p-0 text-sm">
        {STEPS.map((step, index) => {
          const state = stateOf(index, currentIndex);
          return (
            <li
              key={step.id}
              data-state={state}
              aria-current={state === "current" ? "step" : undefined}
              className={cn("flex items-center gap-2 rounded-full px-3.5 py-2 font-semibold", STEP_CLASSES[state])}
            >
              {state === "done" ? (
                <Check className="size-3.5" aria-hidden="true" />
              ) : (
                <span
                  aria-hidden="true"
                  className={cn("grid size-[18px] place-items-center rounded-full text-[11px]", MARKER_CLASSES[state])}
                >
                  {index + 1}
                </span>
              )}
              <span>{step.label}</span>
            </li>
          );
        })}
      </ol>
      <div className="flex items-center gap-4">
        <a
          href="mailto:support@nebula.example"
          className="text-sm font-semibold text-link no-underline hover:text-link-hover hover:underline"
        >
          Besoin d&apos;aide ?
        </a>
        {user ? <UserMenu user={user} variant="compact" /> : null}
      </div>
    </header>
  );
}
