import { eq } from "drizzle-orm";

import { db } from "@/db";
import { team } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth/session";

import { CreateOnboardeeModal } from "./CreateOnboardeeModal";

export async function CreateOnboardeeButton() {
  const user = await getCurrentUser();
  let teamName = "Équipe";

  if (user?.teamId) {
    const row = await db.query.team.findFirst({
      columns: { name: true },
      where: eq(team.id, user.teamId),
    });
    if (row?.name) teamName = row.name;
  }

  return (
    <CreateOnboardeeModal
      managerName={user?.name ?? "Manager"}
      teamName={teamName}
    />
  );
}
