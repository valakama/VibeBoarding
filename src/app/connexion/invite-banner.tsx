import { InitialsAvatar } from "@/components/vb/initials-avatar";
import { getInviterName } from "@/lib/auth/invitation";

/** « Claire Petit t'a invité à rejoindre Nébula » quand on arrive avec ?invite=<onboardingId>. */
export async function InviteBanner({ searchParams }: { searchParams: Promise<{ invite?: string | string[] }> }) {
  const { invite } = await searchParams;
  if (typeof invite !== "string") return null;
  const inviter = await getInviterName(invite);
  if (!inviter) return null;
  return (
    <div className="flex items-center gap-3 rounded-2xl bg-secondary px-4 py-3.5 text-secondary-foreground">
      <InitialsAvatar name={inviter} tone="brand" />
      <span className="text-sm leading-[1.4]">
        {inviter} t&apos;a invité à rejoindre <strong>Nébula</strong> sur VibeBoarding.
      </span>
    </div>
  );
}
