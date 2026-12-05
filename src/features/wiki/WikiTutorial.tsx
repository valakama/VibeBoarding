import { Bado } from "@/components/bado/bado";
import { SectionCard } from "@/components/vb/section-card";

import { WIKI_TUTORIAL_SCREENS } from "./content";

/** Le tutoriel du wiki en page complète (les mêmes étapes que la fenêtre de l'accueil). */
export function WikiTutorial() {
  return (
    <SectionCard eyebrow="Tutoriel du wiki interne" title="Trouve l'info sans faire le tour des bureaux">
      <div className="flex flex-col gap-5 md:flex-row md:items-start">
        <Bado state="pointe" size={96} className="shrink-0 self-center md:self-start" />
        <ol aria-label="Étapes du tutoriel" className="m-0 flex list-none flex-col gap-4 p-0">
          {WIKI_TUTORIAL_SCREENS.map((screen, index) => (
            <li key={screen.title} className="flex items-start gap-3">
              <span className="grid size-[26px] shrink-0 place-items-center rounded-full bg-primary text-[13px] font-bold text-primary-foreground">
                {index + 1}
              </span>
              <span className="flex flex-col gap-1">
                <strong className="font-semibold">{screen.title}</strong>
                <span className="text-sm leading-relaxed">{screen.body}</span>
                <span className="text-[13px] text-muted-foreground">{screen.tip}</span>
              </span>
            </li>
          ))}
        </ol>
      </div>
    </SectionCard>
  );
}
