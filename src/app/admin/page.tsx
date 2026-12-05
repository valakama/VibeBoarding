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
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1.5">
          <h1
            className="m-0 text-3xl font-bold tracking-[-0.02em] md:text-4xl"
            style={{ fontFamily: "var(--font-heading, Unbounded, sans-serif)" }}
          >
            Vue globale des onboardings
          </h1>
          <p className="m-0 text-[#5E5E6B]">Toutes les équipes de Nébula</p>
        </div>
        <RunRemindersButton />
      </header>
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
