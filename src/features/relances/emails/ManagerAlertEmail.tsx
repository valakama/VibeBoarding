import { Section, Text } from "@react-email/components";

import { EmailButton, EmailLayout } from "@/lib/email";

export type ManagerAlertEmailProps = {
  managerFirstName: string;
  onboardeeName: string;
  missionTitle: string;
  lateWorkingDays: number;
  ficheUrl: string;
};

export function managerAlertSubject(onboardeeName: string, missionTitle: string): string {
  return `${onboardeeName} : « ${missionTitle} » en retard`;
}

/** Alerte du manager quand un retard atteint 3 jours ouvrés malgré la relance de l'onboardé. */
export function ManagerAlertEmail({ managerFirstName, onboardeeName, missionTitle, lateWorkingDays, ficheUrl }: ManagerAlertEmailProps) {
  return (
    <EmailLayout
      heading={`${onboardeeName} a besoin d'un coup de main`}
      preview={managerAlertSubject(onboardeeName, missionTitle)}
    >
      <Text style={{ margin: "0 0 18px", fontSize: 15, lineHeight: 1.6 }}>
        Bonjour {managerFirstName}, la mission « {missionTitle} » de {onboardeeName} a {lateWorkingDays} jours ouvrés de
        retard, malgré la relance automatique. Un point rapide peut suffire à débloquer la situation.
      </Text>
      <Section style={{ margin: "0 0 8px" }}>
        <EmailButton href={ficheUrl}>Voir la fiche</EmailButton>
      </Section>
    </EmailLayout>
  );
}
