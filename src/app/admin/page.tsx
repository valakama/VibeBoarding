import { Plus } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";

import { PageHeader } from "@/components/vb/page-header";
import { ProblemMissionsList } from "@/features/admin-qualite/ProblemMissionsList";
import { ReferentLoadChart } from "@/features/admin-qualite/ReferentLoadChart";
import { SatisfactionChart } from "@/features/admin-qualite/SatisfactionChart";
import { StageTimeChart } from "@/features/admin-qualite/StageTimeChart";
import { AdminKpis } from "@/features/admin-vue/AdminKpis";
import { ArrivalsChart } from "@/features/admin-vue/ArrivalsChart";
import { loadAdminOnboardings } from "@/features/admin-vue/load-admin";
import { MissionStatusChart } from "@/features/admin-vue/MissionStatusChart";
import { OnboardingStatusChart } from "@/features/admin-vue/OnboardingStatusChart";
import { PeriodSelect } from "@/features/admin-vue/PeriodSelect";
import {
  adminKpis,
  arrivalsByMonth,
  missionStatusBreakdown,
  onboardingHealthCounts,
  parsePeriod,
  PERIOD_OPTIONS,
  teamSupport,
  watchlist,
} from "@/features/admin-vue/stats";
import { TeamSupportChart } from "@/features/admin-vue/TeamSupportChart";
import { WatchlistTable } from "@/features/admin-vue/WatchlistTable";
import { RunRemindersButton } from "@/features/relances/RunRemindersButton";
import { requireRole } from "@/lib/auth/session";
import { toIsoDate } from "@/lib/domain";

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

const TITLE = "Vue globale des onboardings";

/** Lit la session, la période et la base : rendu à la requête, derrière le `<Suspense>` de la page. */
async function AdminOverview({ searchParams }: { searchParams: SearchParams }) {
  await requireRole("admin");
  const { periode } = await searchParams;
  const period = parsePeriod(typeof periode === "string" ? periode : undefined);
  const periodLabel = PERIOD_OPTIONS.find((option) => option.period === period)!.label.toLowerCase();
  const today = toIsoDate(new Date());
  const onboardings = await loadAdminOnboardings();

  return (
    <>
      <PageHeader
        title={TITLE}
        subtitle="Toutes les équipes de Nébula · données en direct"
        actions={
          <>
            <RunRemindersButton />
            <PeriodSelect period={period} />
            <Link
              href="/admin/comptes"
              className="inline-flex h-11 items-center gap-2 rounded-full bg-primary px-5 font-semibold text-primary-foreground hover:bg-primary/85"
            >
              <Plus className="size-4" aria-hidden="true" />
              Créer un compte
            </Link>
          </>
        }
      />
      <AdminKpis kpis={adminKpis(onboardings, period, today)} />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <TeamSupportChart support={teamSupport(onboardings, today)} />
        <ArrivalsChart months={arrivalsByMonth(onboardings, today)} />
        <OnboardingStatusChart counts={onboardingHealthCounts(onboardings, today)} />
        <MissionStatusChart breakdown={missionStatusBreakdown(onboardings, period, today)} periodLabel={periodLabel} />
      </div>
      <WatchlistTable rows={watchlist(onboardings, today)} />
    </>
  );
}

export default function AdminGlobalPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <>
      <Suspense fallback={<PageHeader title={TITLE} subtitle="Chargement des indicateurs…" />}>
        <AdminOverview searchParams={searchParams} />
      </Suspense>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <StageTimeChart />
        <SatisfactionChart />
        <ProblemMissionsList />
        <ReferentLoadChart />
      </div>
    </>
  );
}
