import { Suspense } from "react";

import { IntroPanel } from "./intro-panel";
import { InviteBanner } from "./invite-banner";
import { SsoButtons } from "./sso-buttons";
import { SsoError } from "./sso-error";

export const metadata = { title: "Connexion · Viboarding" };

/** Planche « Connexion SSO » (docs/maquette/Connexion.dc.html). Page publique. */
export default function ConnexionPage({
  searchParams,
}: {
  searchParams: Promise<{ invite?: string | string[]; error?: string | string[] }>;
}) {
  return (
    <div className="flex min-h-screen flex-wrap bg-background text-[15px] text-foreground">
      <IntroPanel />
      <main className="flex flex-[1_1_480px] items-center justify-center px-6 py-12 sm:px-10">
        <div className="flex w-full max-w-[460px] flex-col gap-6 rounded-3xl border border-border bg-card p-7 shadow-xs sm:p-9">
          <Suspense>
            <InviteBanner searchParams={searchParams} />
          </Suspense>
          <div className="flex flex-col gap-2">
            <p className="text-xs font-bold tracking-[0.06em] text-primary uppercase">
              Espace entreprise · Nébula
            </p>
            <h1 className="font-heading text-[28px] leading-[1.15] font-bold tracking-[-0.02em] sm:text-[30px]">
              Bienvenue chez Nébula
            </h1>
            <p className="leading-normal text-muted-foreground">
              Connecte-toi avec le compte professionnel de ton entreprise.
            </p>
          </div>
          <Suspense>
            <SsoError searchParams={searchParams} />
          </Suspense>
          <Suspense fallback={<div className="h-48" />}>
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
    <div className="flex gap-3 rounded-2xl border border-dashed border-input bg-muted/40 p-4 text-sm leading-normal text-muted-foreground">
      <svg
        className="mt-0.5 flex-none text-primary"
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="9" />
        <path d="M12 11v6M12 7.5v.5" />
      </svg>
      <span>
        Pas d&apos;inscription libre : ton compte est créé par ton manager ou par la direction. Pas reçu
        d&apos;invitation ? <span className="font-semibold text-link">Préviens ton manager</span>.
      </span>
    </div>
  );
}
