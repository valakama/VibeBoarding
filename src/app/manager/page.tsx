import { PageHeader } from "@/components/vb/page-header";
import { CreateOnboardeeButton } from "@/features/invitation/CreateOnboardeeButton";
import { KpiRow } from "@/features/manager-dashboard/KpiRow";
import { OnboardeesTable } from "@/features/manager-dashboard/OnboardeesTable";
import { TeamObjectivesCard } from "@/features/manager-dashboard/TeamObjectivesCard";
import { LateMissionsCard } from "@/features/manager-suivi/LateMissionsCard";
import { PendingValidationsCard } from "@/features/manager-suivi/PendingValidationsCard";
import { RecentFeedbackCard } from "@/features/manager-suivi/RecentFeedbackCard";
import { requireRole } from "@/lib/auth/session";

export default async function ManagerDashboardPage() {
  await requireRole("manager");

  return (
    <>
      <PageHeader title="Tableau de bord" subtitle="Suivi de ton équipe" actions={<CreateOnboardeeButton />} />
      <KpiRow />
      <OnboardeesTable />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <PendingValidationsCard />
        <LateMissionsCard />
        <TeamObjectivesCard />
        <RecentFeedbackCard />
      </div>
    </>
  );
}
