import { Text } from "@react-email/components";

import { EmailButton, EmailLayout } from "@/lib/email";

export const DEFAULT_TEST_RECIPIENT = "test@nebula.example";

/** E-mail envoyé par le bouton « Envoyer un e-mail de test » : vérifie le gabarit et l'envoi. */
export function TestEmail({ appUrl }: { appUrl: string }) {
  return (
    <EmailLayout heading="Ceci est un e-mail de test" preview="Le gabarit des e-mails VibeBoarding" bado="accueil">
      <Text>
        Si tu lis ce message, le gabarit commun des e-mails de VibeBoarding s&apos;affiche correctement : logo,
        couleurs, illustration de Bado et pied de page.
      </Text>
      <EmailButton href={appUrl}>Ouvrir VibeBoarding</EmailButton>
    </EmailLayout>
  );
}
