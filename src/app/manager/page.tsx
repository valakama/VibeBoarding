import { PageHeader } from "@/components/vb/page-header";
import { CreateOnboardeeButton } from "@/features/invitation/CreateOnboardeeButton";
import { dashboardSubtitle } from "@/features/manager-dashboard/dashboard";
import { KpiRow } from "@/features/manager-dashboard/KpiRow";
import { loadManagerDashboard } from "@/features/manager-dashboard/load-dashboard";
import { OnboardeesTable } from "@/features/manager-dashboard/OnboardeesTable";
import { TeamObjectivesCard } from "@/features/manager-dashboard/TeamObjectivesCard";
import { LateMissionsCard } from "@/features/manager-suivi/LateMissionsCard";
import { PendingValidationsCard } from "@/features/manager-suivi/PendingValidationsCard";
import { RecentFeedbackCard } from "@/features/manager-suivi/RecentFeedbackCard";
import { requireRole } from "@/lib/auth/session";
import { toIsoDate } from "@/lib/domain";

export default async function ManagerDashboardPage() {
  const user = await requireRole("manager");
  const today = toIsoDate(new Date());
  const { teamName, rows, kpis, objectives } = await loadManagerDashboard(user, today);

  return (
    <>
      <PageHeader
        title="Tableau de bord"
        subtitle={dashboardSubtitle(rows.length, teamName, today)}
        actions={<CreateOnboardeeButton />}
      />
      <KpiRow kpis={kpis} />
      <OnboardeesTable rows={rows} />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <LateMissionsCard />
        <TeamObjectivesCard objectives={objectives} />
        <PendingValidationsCard />
        <RecentFeedbackCard />
      </div>
    </>
  );
}
