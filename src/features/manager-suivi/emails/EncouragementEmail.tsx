import { Section, Text } from "@react-email/components";

import { EmailButton, EmailLayout } from "@/lib/email";

export type EncouragementEmailProps = {
  onboardeeFirstName: string;
  managerName: string;
  missionTitle: string;
  missionUrl: string;
};

export function encouragementSubject(missionTitle: string): string {
  return `Un coup de pouce pour « ${missionTitle} »`;
}

/** Relance bienveillante envoyée par le manager pour une mission en retard. */
export function EncouragementEmail({ onboardeeFirstName, managerName, missionTitle, missionUrl }: EncouragementEmailProps) {
  return (
    <EmailLayout
      heading={`Courage ${onboardeeFirstName}, tu y es presque !`}
      preview={encouragementSubject(missionTitle)}
      bado="encouragement"
    >
      <Text style={{ margin: "0 0 18px", fontSize: 15, lineHeight: 1.6 }}>
        {managerName} pense à toi : la mission « {missionTitle} » a dépassé son échéance. Pas de panique,
        un petit créneau aujourd&apos;hui suffit souvent pour la boucler. Besoin d&apos;aide ? Ton manager
        et ton buddy sont là.
      </Text>
      <Section style={{ margin: "0 0 8px" }}>
        <EmailButton href={missionUrl}>Voir la mission</EmailButton>
      </Section>
    </EmailLayout>
  );
}
