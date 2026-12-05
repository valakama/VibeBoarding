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
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1.5">
          <h1
            className="m-0 text-3xl font-bold tracking-[-0.02em] md:text-4xl"
            style={{ fontFamily: "var(--font-heading, Unbounded, sans-serif)" }}
          >
            Tableau de bord
          </h1>
          <p className="m-0 text-[#5E5E6B]">Suivi de ton équipe</p>
        </div>
        <CreateOnboardeeButton />
      </header>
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
