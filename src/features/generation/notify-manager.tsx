import { notify } from "@/lib/notify";

import { DraftReadyEmail } from "./DraftReadyEmail";
import type { GenerationInput } from "./types";

/** Prévient le manager (cloche et e-mail) que le brouillon est prêt à relire. */
export async function notifyManagerDraftReady({ onboarding }: GenerationInput): Promise<void> {
  if (!onboarding.managerUserId) return;
  const firstName = onboarding.onboardeeName.split(" ")[0];
  const href = `/manager/onboardes/${onboarding.id}/brouillon`;
  const appUrl = (process.env.APP_URL || "http://localhost:3000").replace(/\/+$/, "");
  const title = `Le brouillon du parcours de ${firstName} est prêt à relire`;

  await notify(onboarding.managerUserId, {
    kind: "draft_ready",
    title,
    body: `Relis le parcours de ${onboarding.onboardeeName}, ajuste les missions, puis valide-le.`,
    href,
    email: {
      subject: title,
      react: (
        <DraftReadyEmail onboardeeName={onboarding.onboardeeName} onboardeeFirstName={firstName} reviewUrl={`${appUrl}${href}`} />
      ),
    },
  });
}
