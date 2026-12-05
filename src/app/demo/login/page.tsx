import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";

import { listDemoAccounts, type DemoAccount } from "@/lib/auth/demo-login";
import { isDemoMode } from "@/lib/auth/demo-mode";

import type { OnboardingStatus, Role } from "@/db/schema";

const ROLE_LABELS: Record<Role, string> = {
  admin: "Direction",
  manager: "Managers",
  onboardee: "Onboardés",
};

const STATUS_LABELS: Record<OnboardingStatus, string> = {
  invited: "Invité, profil à faire",
  profile_validated: "Profil validé",
  generating: "Parcours en génération",
  draft_ready: "Brouillon à relire",
  active: "Parcours en cours",
  completed: "Parcours terminé",
};

export default function DemoLoginPage() {
  return (
    <main className="mx-auto flex min-h-screen font-sans w-full max-w-3xl flex-col gap-8 px-6 py-12">
      <header className="flex flex-col gap-2">
        <p className="text-sm font-semibold uppercase tracking-wide text-[#7A2E5A]">Mode démo</p>
        <h1 className="text-3xl font-bold tracking-tight">Choisis un personnage</h1>
        <p className="text-[#5E5E6B]">
          Connecte-toi en un clic avec un compte de Nébula, sans mot de passe.
        </p>
      </header>
      <Suspense fallback={<p className="text-[#5E5E6B]">Chargement des comptes…</p>}>
        <AccountList />
      </Suspense>
    </main>
  );
}

async function AccountList() {
  await connection();
  if (!isDemoMode()) notFound();
  const accounts = await listDemoAccounts();
  const roles: Role[] = ["admin", "manager", "onboardee"];
  return (
    <div className="flex flex-col gap-8">
      {roles.map((role) => (
        <AccountGroup key={role} title={ROLE_LABELS[role]} accounts={accounts.filter((a) => a.role === role)} />
      ))}
    </div>
  );
}

function AccountGroup({ title, accounts }: { title: string; accounts: DemoAccount[] }) {
  if (accounts.length === 0) return null;
  return (
    <section aria-labelledby={`groupe-${title}`} className="flex flex-col gap-3">
      <h2 id={`groupe-${title}`} className="text-lg font-semibold">
        {title} <span className="text-sm font-normal text-[#5E5E6B]">({accounts.length})</span>
      </h2>
      <ul className="grid gap-2 sm:grid-cols-2">
        {accounts.map((account) => (
          <li key={account.email}>
            <a
              href={`/demo/login?as=${encodeURIComponent(account.email)}`}
              className="flex flex-col rounded-2xl border border-[#D9D8D0] bg-white px-4 py-3 hover:border-[#7A2E5A]"
            >
              <span className="font-semibold">{account.name}</span>
              <span className="text-sm text-[#5E5E6B]">
                {[account.jobTitle, account.onboardingStatus && STATUS_LABELS[account.onboardingStatus]]
                  .filter(Boolean)
                  .join(" · ")}
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
