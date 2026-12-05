import { Suspense } from "react";

import { PageHeader } from "@/components/vb/page-header";
import { AccountFiltersBar } from "@/features/comptes/AccountFiltersBar";
import { AccountsTable } from "@/features/comptes/AccountsTable";
import { CreateAccountDialog } from "@/features/comptes/CreateAccountDialog";
import { parseAccountFilters } from "@/features/comptes/filters";
import { loadAccounts, loadManagers, loadTeams } from "@/features/comptes/queries";
import { requireRole } from "@/lib/auth/session";

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

const TITLE = "Comptes";
const SUBTITLE = "Managers et onboardés de Nébula : crée leurs comptes et suis leurs invitations.";

/** Lit la session, les filtres et la base : rendu à la requête, derrière le `<Suspense>` de la page. */
async function AdminAccounts({ searchParams }: { searchParams: SearchParams }) {
  await requireRole("admin");
  const filters = parseAccountFilters(await searchParams);
  const [teams, managers] = await Promise.all([loadTeams(), loadManagers()]);
  const accounts = await loadAccounts(filters, teams);

  return (
    <>
      <PageHeader
        title={TITLE}
        subtitle={SUBTITLE}
        actions={
          <>
            <AccountFiltersBar filters={filters} teams={teams} />
            <CreateAccountDialog teams={teams} managers={managers} />
          </>
        }
      />
      <AccountsTable rows={accounts} />
    </>
  );
}

export default function AdminAccountsPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <Suspense fallback={<PageHeader title={TITLE} subtitle="Chargement des comptes…" />}>
      <AdminAccounts searchParams={searchParams} />
    </Suspense>
  );
}
