import { Text } from "@react-email/components";

import { EmailButton, EmailLayout } from "@/lib/email";

type JourneyChangedEmailProps = { firstName: string; managerName: string; summary: string; url: string };

/** E-mail à l'onboardé : son manager a modifié son parcours en cours. */
export function JourneyChangedEmail({ firstName, managerName, summary, url }: JourneyChangedEmailProps) {
  return (
    <EmailLayout heading={`${firstName}, ton parcours évolue`} preview={summary} bado="encouragement">
      <Text>{managerName} vient d&apos;ajuster ton parcours d&apos;intégration :</Text>
      <Text>
        <strong>{summary}</strong>
      </Text>
      <EmailButton href={url}>Voir mon parcours</EmailButton>
    </EmailLayout>
  );
}
