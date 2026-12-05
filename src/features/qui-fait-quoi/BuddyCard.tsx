import { getCurrentUser } from "@/lib/auth/session";

import { BuddyCardView } from "./BuddyCardView";
import { getBuddyDataForUser } from "./queries";

export async function BuddyCard() {
  const user = await getCurrentUser();
  const data = user
    ? await getBuddyDataForUser(user.id)
    : { buddy: null, currentStageLabel: null, referents: [] };

  return <BuddyCardView data={data} />;
}
