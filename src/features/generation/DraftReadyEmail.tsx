import { Text } from "@react-email/components";

import { EmailButton, EmailLayout } from "@/lib/email";

type DraftReadyEmailProps = {
  onboardeeName: string;
  onboardeeFirstName: string;
  reviewUrl: string;
};

/** E-mail au manager : le brouillon du parcours de son nouvel arrivant est prêt à relire. */
export function DraftReadyEmail({ onboardeeName, onboardeeFirstName, reviewUrl }: DraftReadyEmailProps) {
  return (
    <EmailLayout
      heading={`Le brouillon du parcours de ${onboardeeFirstName} est prêt à relire`}
      preview={`Relis et valide le parcours de ${onboardeeName}`}
      bado="accueil"
    >
      <Text>
        L&apos;IA a préparé un brouillon du parcours d&apos;intégration de {onboardeeName}. Relis-le, ajuste les missions
        si besoin, puis valide-le : {onboardeeFirstName} n&apos;y aura accès qu&apos;après ta validation.
      </Text>
      <EmailButton href={reviewUrl}>Relire le brouillon</EmailButton>
    </EmailLayout>
  );
}
