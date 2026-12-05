import { Bado } from "@/components/bado/bado";

import { GenerationPoller } from "./GenerationPoller";
import { ProgressMessages } from "./ProgressMessages";

type WaitingScreenProps = {
  /** `generating` : l'IA prépare le brouillon ; `review` : le manager le relit. */
  mode: "generating" | "review";
  companyName: string;
  managerName: string | null;
  arrivalDate: string | null;
};

const GENERATING_REFRESH_MS = 3_000;
const REVIEW_REFRESH_MS = 10_000;

function progressMessages(companyName: string): string[] {
  return [
    `Je lis la doc de ${companyName}…`,
    "Je regarde ton profil…",
    "Je prépare ta première semaine…",
    "Je choisis les bonnes personnes pour t'aider…",
    "Je vérifie que tout s'enchaîne…",
  ];
}

function formatArrival(isoDate: string): string {
  return new Intl.DateTimeFormat("fr-FR", { dateStyle: "full", timeZone: "UTC" }).format(new Date(`${isoDate}T12:00:00Z`));
}

/** Écran d'attente de l'onboardé entre la validation de son profil et la validation du parcours par son manager. */
export function WaitingScreen({ mode, companyName, managerName, arrivalDate }: WaitingScreenProps) {
  if (mode === "generating") {
    return (
      <section className="flex flex-col items-center gap-5 text-center" aria-labelledby="waiting-title">
        <Bado state="reflexion" animated size={168} loading="eager" />
        <h1 id="waiting-title" className="font-heading text-3xl font-bold tracking-tight sm:text-4xl">
          On prépare ton parcours
        </h1>
        <ProgressMessages messages={progressMessages(companyName)} />
        <p className="max-w-md text-muted-foreground">
          Ça prend environ une minute. Tu peux laisser cette page ouverte : elle se met à jour toute seule.
        </p>
        <GenerationPoller start intervalMs={GENERATING_REFRESH_MS} />
      </section>
    );
  }

  const managerFirstName = managerName?.split(" ")[0] ?? "Ton manager";
  return (
    <section className="flex flex-col items-center gap-5 text-center" aria-labelledby="waiting-title">
      <Bado state="repos" animated size={168} loading="eager" />
      <h1 id="waiting-title" className="font-heading text-3xl font-bold tracking-tight sm:text-4xl">
        {managerFirstName} relit ton parcours
      </h1>
      <p className="max-w-md text-lg text-muted-foreground">Tu seras prévenu dès qu&apos;il est prêt.</p>
      {arrivalDate ? <p className="text-sm font-semibold text-primary">Ton arrivée est prévue le {formatArrival(arrivalDate)}.</p> : null}
      <GenerationPoller start={false} intervalMs={REVIEW_REFRESH_MS} />
    </section>
  );
}
