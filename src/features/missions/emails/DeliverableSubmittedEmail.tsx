import { Button, Text } from "@react-email/components";

import { EmailLayout } from "@/lib/email/email-layout";

export function DeliverableSubmittedEmail({
  onboardeeName,
  missionTitle,
  deliverableUrl,
  deliverableNote,
  reviewUrl,
}: {
  onboardeeName: string;
  missionTitle: string;
  deliverableUrl: string;
  deliverableNote: string | null;
  reviewUrl: string;
}) {
  return (
    <EmailLayout
      heading={`Livrable à valider : ${missionTitle}`}
      preview={`${onboardeeName} a déposé un livrable`}
      bado="encouragement"
    >
      <Text>
        <strong>{onboardeeName}</strong> vient de déposer un livrable pour la mission «{" "}
        {missionTitle} » et attend ta validation.
      </Text>
      <Text>
        Lien : <a href={deliverableUrl}>{deliverableUrl}</a>
      </Text>
      {deliverableNote ? <Text>Mot : « {deliverableNote} »</Text> : null}
      <Button
        href={reviewUrl}
        style={{
          background: "#7a2e5a",
          color: "#ffffff",
          borderRadius: "999px",
          padding: "12px 24px",
          fontWeight: 600,
          textDecoration: "none",
        }}
      >
        Valider depuis le tableau de bord
      </Button>
    </EmailLayout>
  );
}
