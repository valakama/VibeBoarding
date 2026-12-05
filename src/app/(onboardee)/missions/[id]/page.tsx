import { notFound } from "next/navigation";

import { MissionDetailView } from "@/features/missions/MissionDetailView";
import { getMissionDetailData } from "@/features/missions/queries";
import { requireRole } from "@/lib/auth/session";

export default async function MissionDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireRole("onboardee");
  const { id } = await params;
  const detail = await getMissionDetailData(user.id, id);

  if (!detail) notFound();

  return <MissionDetailView detail={detail} />;
}
