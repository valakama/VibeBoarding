import { Check } from "lucide-react";

import { BrandLogo } from "./BrandLogo";

export type ArrivalStep = "connexion" | "profil" | "parcours";

const STEPS: { id: ArrivalStep; label: string; number: number }[] = [
  { id: "connexion", label: "Connexion", number: 1 },
  { id: "profil", label: "Ton profil", number: 2 },
  { id: "parcours", label: "Ton parcours", number: 3 },
];

type ArrivalHeaderProps = {
  currentStep: ArrivalStep;
};

export function ArrivalHeader({ currentStep }: ArrivalHeaderProps) {
  const currentIndex = STEPS.findIndex((s) => s.id === currentStep);

  return (
    <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E4E3DC] bg-white px-6 py-4 md:px-10">
      <BrandLogo />
      <ol aria-label="Étapes" className="m-0 flex list-none flex-wrap gap-2 p-0 text-sm">
        {STEPS.map((step, index) => {
          const isDone = index < currentIndex;
          const isCurrent = index === currentIndex;

          if (isDone) {
            return (
              <li
                key={step.id}
                className="flex items-center gap-2 rounded-full bg-[#E3F4EA] px-3.5 py-2 font-semibold text-[#1B6B43]"
              >
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{step.label}</span>
              </li>
            );
          }

          if (isCurrent) {
            return (
              <li
                key={step.id}
                aria-current="step"
                className="flex items-center gap-2 rounded-full bg-[var(--primary,#7A2E5A)] px-3.5 py-2 font-semibold text-white"
              >
                <span className="grid h-[18px] w-[18px] place-items-center rounded-full bg-white text-[11px] font-extrabold text-[var(--primary,#7A2E5A)]">
                  {step.number}
                </span>
                <span>{step.label}</span>
              </li>
            );
          }

          return (
            <li
              key={step.id}
              className="flex items-center gap-2 rounded-full bg-[#EFEFEA] px-3.5 py-2 font-semibold text-[#55555F]"
            >
              <span className="grid h-[18px] w-[18px] place-items-center rounded-full border-[1.5px] border-[#55555F] text-[11px]">
                {step.number}
              </span>
              <span>{step.label}</span>
            </li>
          );
        })}
      </ol>
      <a
        href="mailto:support@nebula.example"
        className="text-sm font-semibold text-[var(--primary,#7A2E5A)] no-underline hover:underline"
      >
        Besoin d&apos;aide ?
      </a>
    </header>
  );
}
