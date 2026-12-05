import { notify, notifyPerson } from "@/lib/notify";

import { referentAssignments, referentSubject } from "./draft";
import { BuddyEmail, JourneyReadyEmail, ReferentEmail } from "./emails";
import type { Draft } from "./types";

type ValidationNotice = {
  onboardeeUserId: string;
  onboardeeName: string;
  managerName: string;
  draft: Draft;
};

/** Prévient l'onboardé (cloche et e-mail), chaque référent et le buddy que le parcours est validé. */
export async function notifyJourneyValidated({ onboardeeUserId, onboardeeName, managerName, draft }: ValidationNotice) {
  const firstName = onboardeeName.split(" ")[0];
  const appUrl = (process.env.APP_URL || "http://localhost:3000").replace(/\/+$/, "");

  await notify(onboardeeUserId, {
    kind: "journey_ready",
    title: "Ton parcours est prêt",
    body: `${managerName} a validé ton parcours d'intégration.`,
    href: "/accueil",
    email: {
      subject: "Ton parcours est prêt",
      react: <JourneyReadyEmail firstName={firstName} managerName={managerName} url={`${appUrl}/accueil`} />,
    },
  });

  for (const { personId, missions } of referentAssignments(draft)) {
    await notifyPerson(personId, {
      kind: "referent_assigned",
      subject: referentSubject(firstName, missions),
      react: <ReferentEmail onboardeeName={onboardeeName} onboardeeFirstName={firstName} missions={missions} />,
    });
  }

  if (draft.buddyPersonId) {
    await notifyPerson(draft.buddyPersonId, {
      kind: "buddy_assigned",
      subject: `Tu es le buddy de ${firstName}`,
      react: <BuddyEmail onboardeeName={onboardeeName} onboardeeFirstName={firstName} />,
    });
  }
}
