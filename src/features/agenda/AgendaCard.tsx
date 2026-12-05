import { getCurrentUser } from "@/lib/auth/session";

import { AgendaCardView } from "./AgendaCardView";
import { getAgendaItemsForUser } from "./queries";

export async function AgendaCard() {
  const user = await getCurrentUser();
  const items = user ? await getAgendaItemsForUser(user.id) : [];

  return <AgendaCardView items={items} />;
}
