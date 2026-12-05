import { getInviterName } from "@/lib/auth/invitation";

function initialsOf(name: string): string {
  return name
    .split(/\s+/)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("")
    .slice(0, 2);
}

/** « Claire Petit t'a invité à rejoindre Nébula » quand on arrive avec ?invite=<onboardingId>. */
export async function InviteBanner({ searchParams }: { searchParams: Promise<{ invite?: string | string[] }> }) {
  const { invite } = await searchParams;
  if (typeof invite !== "string") return null;
  const inviter = await getInviterName(invite);
  if (!inviter) return null;
  return (
    <div className="flex items-center gap-3 rounded-2xl bg-[#F4E4EC] px-4 py-3.5 text-[#5E1F45]">
      <span
        aria-hidden="true"
        className="grid size-9 flex-none place-items-center rounded-full bg-[#7A2E5A] text-[13px] font-bold text-white"
      >
        {initialsOf(inviter)}
      </span>
      <span className="text-sm leading-[1.4]">
        {inviter} t&apos;a invité à rejoindre <strong>Nébula</strong> sur VibeBoarding.
      </span>
    </div>
  );
}
