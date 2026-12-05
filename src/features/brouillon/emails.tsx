import { Text } from "@react-email/components";

import { EmailButton, EmailLayout } from "@/lib/email";

/** E-mail à l'onboardé : son parcours est validé et accessible. */
export function JourneyReadyEmail({ firstName, managerName, url }: { firstName: string; managerName: string; url: string }) {
  return (
    <EmailLayout heading={`${firstName}, ton parcours est prêt`} preview="Ton parcours d'intégration t'attend" bado="bravo">
      <Text>
        {managerName} vient de valider ton parcours d&apos;intégration. Tes missions, tes référents et ton buddy
        t&apos;attendent : jette un œil à ta première semaine.
      </Text>
      <EmailButton href={url}>Découvrir mon parcours</EmailButton>
    </EmailLayout>
  );
}

type ReferentEmailProps = {
  onboardeeName: string;
  onboardeeFirstName: string;
  missions: { title: string; periodLabel: string }[];
};

/** E-mail à un référent : les missions de l'onboardé dont il est le contact. */
export function ReferentEmail({ onboardeeName, onboardeeFirstName, missions }: ReferentEmailProps) {
  return (
    <EmailLayout heading={`Tu es référent de ${onboardeeFirstName}`} preview={`${onboardeeName} compte sur toi`} bado="encouragement">
      <Text>
        {onboardeeName} arrive bientôt. Tu es son référent pour {missions.length > 1 ? "ces missions" : "cette mission"} :
      </Text>
      {missions.map((m) => (
        <Text key={`${m.title}-${m.periodLabel}`}>
          • <strong>{m.title}</strong>, prévue {m.periodLabel.toLowerCase()}
        </Text>
      ))}
      <Text>Prends quelques minutes pour l&apos;accueillir et répondre à ses questions.</Text>
    </EmailLayout>
  );
}

/** E-mail au buddy : il accompagnera l'onboardé pendant son intégration. */
export function BuddyEmail({ onboardeeName, onboardeeFirstName }: { onboardeeName: string; onboardeeFirstName: string }) {
  return (
    <EmailLayout heading={`Tu es le buddy de ${onboardeeFirstName}`} preview={`Accompagne ${onboardeeName}`} bado="accueil">
      <Text>
        Tu as été choisi comme buddy de {onboardeeName}. Ton rôle : un café la première semaine, des réponses aux petites
        questions, et un coup de main pour trouver les bonnes personnes.
      </Text>
    </EmailLayout>
  );
}
