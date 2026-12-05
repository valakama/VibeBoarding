import { Section, Text } from "@react-email/components";

import { EmailButton, EmailLayout } from "@/lib/email";

export type OnboardeeReminderEmailProps = {
  firstName: string;
  missionTitles: readonly string[];
  /** Missions encore à faire dans l'étape de la première mission en retard. */
  remainingInStage: number;
  stageTitle: string | null;
  missionUrl: string;
};

export function onboardeeReminderSubject(firstName: string, lateCount: number): string {
  return lateCount > 1 ? `${firstName}, ${lateCount} missions t'attendent` : `${firstName}, une mission t'attend`;
}

/** Relance automatique de l'onboardé : missions en retard, avec Bado qui encourage. */
export function OnboardeeReminderEmail({ firstName, missionTitles, remainingInStage, stageTitle, missionUrl }: OnboardeeReminderEmailProps) {
  return (
    <EmailLayout
      heading={`Courage ${firstName}, tu y es presque !`}
      preview={onboardeeReminderSubject(firstName, missionTitles.length)}
      bado="encouragement"
    >
      <Text style={{ margin: "0 0 12px", fontSize: 15, lineHeight: 1.6 }}>
        {missionTitles.length > 1 ? "Ces missions ont" : "Cette mission a"} dépassé leur échéance :
      </Text>
      <ul style={{ margin: "0 0 16px", paddingLeft: 20, fontSize: 15, lineHeight: 1.6 }}>
        {missionTitles.map((title) => (
          <li key={title}>« {title} »</li>
        ))}
      </ul>
      {remainingInStage > 0 ? (
        <Text style={{ margin: "0 0 18px", fontSize: 15, lineHeight: 1.6 }}>
          Il te reste {remainingInStage} {remainingInStage > 1 ? "missions" : "mission"} pour boucler{" "}
          {stageTitle ? <>l&apos;étape « {stageTitle} »</> : "cette étape"}. Un petit
          créneau aujourd&apos;hui suffit souvent ; ton manager et ton buddy sont là si tu bloques.
        </Text>
      ) : null}
      <Section style={{ margin: "0 0 8px" }}>
        <EmailButton href={missionUrl}>Reprendre ma mission</EmailButton>
      </Section>
    </EmailLayout>
  );
}
