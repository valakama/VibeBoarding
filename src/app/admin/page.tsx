import { PageHeader } from "@/components/vb/page-header";
import { ProblemMissionsList } from "@/features/admin-qualite/ProblemMissionsList";
import { ReferentLoadChart } from "@/features/admin-qualite/ReferentLoadChart";
import { SatisfactionChart } from "@/features/admin-qualite/SatisfactionChart";
import { StageTimeChart } from "@/features/admin-qualite/StageTimeChart";
import { AdminKpis } from "@/features/admin-vue/AdminKpis";
import { ArrivalsChart } from "@/features/admin-vue/ArrivalsChart";
import { MissionStatusChart } from "@/features/admin-vue/MissionStatusChart";
import { OnboardingStatusChart } from "@/features/admin-vue/OnboardingStatusChart";
import { TeamSupportChart } from "@/features/admin-vue/TeamSupportChart";
import { WatchlistTable } from "@/features/admin-vue/WatchlistTable";
import { RunRemindersButton } from "@/features/relances/RunRemindersButton";
import { requireRole } from "@/lib/auth/session";

export default async function AdminGlobalPage() {
  await requireRole("admin");

  return (
    <>
      <PageHeader
        title="Vue globale des onboardings"
        subtitle="Toutes les équipes de Nébula"
        actions={<RunRemindersButton />}
      />
      <AdminKpis />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <TeamSupportChart />
        <OnboardingStatusChart />
        <ArrivalsChart />
        <MissionStatusChart />
      </div>
      <WatchlistTable />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <StageTimeChart />
        <SatisfactionChart />
        <ProblemMissionsList />
        <ReferentLoadChart />
      </div>
    </>
  );
}
