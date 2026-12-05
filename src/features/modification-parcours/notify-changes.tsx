import { referentSubject, type ReferentAssignment } from "@/features/brouillon/draft";
import { ReferentEmail } from "@/features/brouillon/emails";
import { notify, notifyPerson } from "@/lib/notify";

import { JourneyChangedEmail } from "./emails";

type ChangeNotice = {
  onboardeeUserId: string;
  onboardeeName: string;
  managerName: string;
  summary: string;
  referents: ReferentAssignment[];
};

/** Prévient l'onboardé (cloche et e-mail, avec le résumé) et chaque nouveau référent. */
export async function notifyJourneyChanged({ onboardeeUserId, onboardeeName, managerName, summary, referents }: ChangeNotice) {
  const firstName = onboardeeName.split(" ")[0];
  const appUrl = (process.env.APP_URL || "http://localhost:3000").replace(/\/+$/, "");

  await notify(onboardeeUserId, {
    kind: "journey_updated",
    title: "Ton parcours a été modifié",
    body: summary,
    href: "/parcours",
    email: {
      subject: `Ton parcours a été modifié : ${summary}`,
      react: <JourneyChangedEmail firstName={firstName} managerName={managerName} summary={summary} url={`${appUrl}/parcours`} />,
    },
  });

  for (const { personId, missions } of referents) {
    await notifyPerson(personId, {
      kind: "referent_assigned",
      subject: referentSubject(firstName, missions),
      react: <ReferentEmail onboardeeName={onboardeeName} onboardeeFirstName={firstName} missions={missions} />,
    });
  }
}
