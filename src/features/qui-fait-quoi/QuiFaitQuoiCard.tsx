import { getCurrentUser } from "@/lib/auth/session";

import { QuiFaitQuoiCardView } from "./QuiFaitQuoiCardView";
import { getQuiFaitQuoiData } from "./queries";

export async function QuiFaitQuoiCard() {
  const user = await getCurrentUser();
  const data = user
    ? await getQuiFaitQuoiData(user)
    : {
        tree: { ceo: null, manager: null, me: null, teammates: [], keyLeads: [] },
        contacts: [],
      };

  return <QuiFaitQuoiCardView tree={data.tree} contacts={data.contacts} />;
}
