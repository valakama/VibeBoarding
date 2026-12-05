import { Section, Text } from "@react-email/components";

import { EmailButton, EmailLayout } from "@/lib/email";

import { formatArrivalDateFr } from "../validation";

export type InvitationEmailProps = {
  onboardeeFirstName: string;
  managerName: string;
  managerRole?: string | null;
  teamName?: string | null;
  jobTitle: string;
  arrivalDate: string;
  hasCv: boolean;
  invitationUrl: string;
};

export function invitationSubject(managerName: string): string {
  const firstName = managerName.trim().split(/\s+/)[0] || managerName;
  return `${firstName} t'invite à démarrer ton intégration chez Nébula`;
}

export function InvitationEmail({
  onboardeeFirstName,
  managerName,
  managerRole,
  teamName,
  jobTitle,
  arrivalDate,
  hasCv,
  invitationUrl,
}: InvitationEmailProps) {
  const managerIntro = managerRole ? `${managerName}, ${managerRole},` : managerName;
  const roleSummary = teamName ? `${jobTitle}, équipe ${teamName}` : jobTitle;

  return (
    <EmailLayout
      heading={`Bienvenue ${onboardeeFirstName}, ton parcours t'attend.`}
      preview={invitationSubject(managerName)}
      bado="accueil"
    >
      <Text style={{ margin: "0 0 18px", fontSize: 15, lineHeight: 1.6 }}>
        {managerIntro} a créé ton compte VibeBoarding. Tu y trouveras ton parcours
        d&apos;intégration, tes premières missions et les personnes à qui t&apos;adresser.
      </Text>

      <Section style={{ margin: "0 0 22px" }}>
        <Text style={{ margin: "0 0 8px", fontSize: 15 }}>
          • Arrivée prévue le {formatArrivalDateFr(arrivalDate)}
        </Text>
        <Text style={{ margin: "0 0 8px", fontSize: 15 }}>
          • Poste : {roleSummary}
        </Text>
        {hasCv ? (
          <Text style={{ margin: 0, fontSize: 15 }}>
            • Ton profil sera prérempli à partir de ton CV
          </Text>
        ) : null}
      </Section>

      <Section style={{ margin: "0 0 24px" }}>
        <EmailButton href={invitationUrl}>Me connecter avec mon compte pro</EmailButton>
      </Section>

      <Text style={{ margin: 0, fontSize: 13, color: "#5e5e6b", lineHeight: 1.5 }}>
        Ce lien est valable 7 jours. Tu n&apos;attendais pas cette invitation ? Ignore
        simplement cet e-mail.
      </Text>
    </EmailLayout>
  );
}
