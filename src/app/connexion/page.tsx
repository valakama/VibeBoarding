import { Suspense } from "react";

import { IntroPanel } from "./intro-panel";
import { InviteBanner } from "./invite-banner";
import { SsoButtons } from "./sso-buttons";

export const metadata = { title: "Connexion · VibeBoarding" };

/** Planche « Connexion SSO » (docs/maquette/Connexion.dc.html). Page publique. */
export default function ConnexionPage({
  searchParams,
}: {
  searchParams: Promise<{ invite?: string | string[] }>;
}) {
  return (
    <div className="flex min-h-screen flex-wrap bg-[#F4F4F0] font-['Plus_Jakarta_Sans',system-ui,sans-serif] text-[15px] text-[#16161D]">
      <IntroPanel />
      <main className="flex flex-[1_1_480px] items-center justify-center px-8 py-12">
        <div className="flex w-full max-w-[440px] flex-col gap-7">
          <Suspense>
            <InviteBanner searchParams={searchParams} />
          </Suspense>
          <div className="flex flex-col gap-2">
            <h1 className="font-['Unbounded',sans-serif] text-[30px] font-bold leading-[1.15] tracking-[-0.02em]">
              Bienvenue chez Nébula
            </h1>
            <p className="leading-normal text-[#5E5E6B]">Connecte-toi avec le compte professionnel de ton entreprise.</p>
          </div>
          <Suspense fallback={<div className="h-[192px]" />}>
            <SsoButtons />
          </Suspense>
          <NoSignUpNotice />
        </div>
      </main>
    </div>
  );
}

function NoSignUpNotice() {
  return (
    <div className="flex gap-3 rounded-2xl border border-dashed border-[#C9C8BF] p-4 text-sm leading-normal text-[#4A4A55]">
      <svg className="mt-0.5 flex-none" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="9" />
        <path d="M12 11v6M12 7.5v.5" />
      </svg>
      <span>
        Pas d&apos;inscription libre : ton compte est créé par ton manager ou par la direction. Pas reçu
        d&apos;invitation ? <span className="font-semibold text-[#7A2E5A]">Préviens ton manager</span>.
      </span>
    </div>
  );
}
