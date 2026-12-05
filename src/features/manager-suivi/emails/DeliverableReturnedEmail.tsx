import { Section, Text } from "@react-email/components";

import { EmailButton, EmailLayout } from "@/lib/email";

export type DeliverableReturnedEmailProps = {
  onboardeeFirstName: string;
  managerName: string;
  missionTitle: string;
  comment: string;
  missionUrl: string;
};

export function deliverableReturnedSubject(managerName: string, missionTitle: string): string {
  return `${managerName} te demande de reprendre « ${missionTitle} »`;
}

/** Envoyé quand le manager renvoie un livrable avec son commentaire. */
export function DeliverableReturnedEmail({
  onboardeeFirstName,
  managerName,
  missionTitle,
  comment,
  missionUrl,
}: DeliverableReturnedEmailProps) {
  return (
    <EmailLayout
      heading={`${onboardeeFirstName}, ton livrable est à reprendre.`}
      preview={deliverableReturnedSubject(managerName, missionTitle)}
    >
      <Text style={{ margin: "0 0 18px", fontSize: 15, lineHeight: 1.6 }}>
        {managerName} a relu ton livrable pour « {missionTitle} » et te laisse ce retour :
      </Text>
      <Section style={{ margin: "0 0 22px", padding: "14px 18px", background: "#fbddd4", borderRadius: 16 }}>
        <Text style={{ margin: 0, fontSize: 15, lineHeight: 1.6 }}>{comment}</Text>
      </Section>
      <Section style={{ margin: "0 0 8px" }}>
        <EmailButton href={missionUrl}>Reprendre la mission</EmailButton>
      </Section>
    </EmailLayout>
  );
}
