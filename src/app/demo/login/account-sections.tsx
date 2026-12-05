import { connection } from "next/server";
import { notFound } from "next/navigation";

import { SectionCard } from "@/components/vb/section-card";
import { listDemoAccounts, type DemoAccount } from "@/lib/auth/demo-login";
import { isDemoMode } from "@/lib/auth/demo-mode";

import { AccountCard } from "./account-card";
import { KEY_PERSONAS } from "./labels";

/** Personnages clés puis tous les comptes, groupés par rôle et par état. */
export async function AccountSections() {
  await connection();
  if (!isDemoMode()) notFound();
  const accounts = await listDemoAccounts();
  const byEmail = new Map(accounts.map((a) => [a.email, a]));
  const onboardees = accounts.filter((a) => a.role === "onboardee");

  return (
    <div className="flex flex-col gap-6">
      <SectionCard eyebrow="Scénario" title="Personnages clés de la démo" className="border-primary/30">
        <AccountGrid
          accounts={KEY_PERSONAS.flatMap(({ email, scenario }) => {
            const account = byEmail.get(email);
            return account ? [{ account, scenario }] : [];
          })}
        />
      </SectionCard>
      <AccountGroup title="Direction" accounts={accounts.filter((a) => a.role === "admin")} />
      <AccountGroup title="Managers" accounts={accounts.filter((a) => a.role === "manager")} />
      <AccountGroup
        title="Onboardés avant l'arrivée"
        accounts={onboardees.filter((a) => !["active", "completed"].includes(a.onboardingStatus ?? ""))}
      />
      <AccountGroup title="Onboardés en parcours" accounts={onboardees.filter((a) => a.onboardingStatus === "active")} />
      <AccountGroup
        title="Parcours terminés"
        accounts={onboardees.filter((a) => a.onboardingStatus === "completed")}
      />
    </div>
  );
}

function AccountGroup({ title, accounts }: { title: string; accounts: DemoAccount[] }) {
  if (accounts.length === 0) return null;
  return (
    <SectionCard eyebrow={`${accounts.length} compte${accounts.length > 1 ? "s" : ""}`} title={title}>
      <AccountGrid accounts={accounts.map((account) => ({ account }))} />
    </SectionCard>
  );
}

function AccountGrid({ accounts }: { accounts: { account: DemoAccount; scenario?: string }[] }) {
  return (
    <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
      {accounts.map(({ account, scenario }) => (
        <li key={account.email} className="min-w-0">
          <AccountCard account={account} scenario={scenario} />
        </li>
      ))}
    </ul>
  );
}
