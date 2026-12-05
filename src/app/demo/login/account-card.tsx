import { InitialsAvatar } from "@/components/vb/initials-avatar";
import { StatusPill } from "@/components/vb/status-pill";
import type { DemoAccount } from "@/lib/auth/demo-login";

import { ONBOARDING_PILLS } from "./labels";

type AccountCardProps = {
  account: DemoAccount;
  /** Scénario de démo, affiché à la place du poste. */
  scenario?: string;
};

/** Carte cliquable : connecte le compte et ouvre sa page d'arrivée. */
export function AccountCard({ account, scenario }: AccountCardProps) {
  const pill = account.onboardingStatus ? ONBOARDING_PILLS[account.onboardingStatus] : null;
  const detail = [account.jobTitle, account.teamName && `Équipe ${account.teamName}`].filter(Boolean).join(" · ");
  return (
    <a
      href={`/demo/login?as=${encodeURIComponent(account.email)}`}
      className="group flex h-full items-center gap-3 rounded-xl border border-input bg-card px-4 py-3 transition-colors hover:border-primary focus-visible:outline-2 focus-visible:outline-ring"
    >
      <InitialsAvatar name={account.name} />
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate font-semibold group-hover:text-primary">{account.name}</span>
        <span className="truncate text-[13px] text-muted-foreground">{scenario ?? detail}</span>
      </span>
      {pill ? (
        <StatusPill status={pill.status} size="sm">
          {pill.label}
        </StatusPill>
      ) : null}
    </a>
  );
}
