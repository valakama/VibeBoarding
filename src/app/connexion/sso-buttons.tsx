import { connection } from "next/server";

import { isDemoMode } from "@/lib/auth/demo-mode";

const BASE =
  "flex h-14 items-center justify-center gap-3 rounded-2xl font-semibold no-underline transition-colors";
const SECONDARY = `${BASE} border border-[#D9D8D0] bg-white text-[#16161D] hover:border-[#7A2E5A]`;

/**
 * Boutons SSO de la planche. En mode démo, ils ouvrent le sélecteur de personnages ;
 * le vrai OAuth Google (#31) et Microsoft (#34) viendra ensuite.
 */
export async function SsoButtons() {
  await connection();
  const href = isDemoMode() ? "/demo/login" : undefined;
  return (
    <div className="flex flex-col gap-3">
      <SsoLink href={href} className={`${BASE} bg-[#7A2E5A] text-white hover:bg-[#5E1F45]`}>
        <span aria-hidden="true" className="grid size-6 place-items-center rounded-full bg-white text-[13px] font-extrabold text-[#16161D]">
          G
        </span>
        Continuer avec Google
      </SsoLink>
      <SsoLink href={href} className={SECONDARY}>
        <span aria-hidden="true" className="grid size-6 place-items-center rounded-md bg-[#7A2E5A] text-[13px] font-extrabold text-white">
          M
        </span>
        Continuer avec Microsoft
      </SsoLink>
      <SsoLink href={href} className={SECONDARY}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="8" cy="15" r="4" />
          <path d="M11 12l9-9M17 6l3 3M15 8l2 2" />
        </svg>
        Autre SSO (Okta, Azure AD…)
      </SsoLink>
    </div>
  );
}

function SsoLink({ href, className, children }: { href?: string; className: string; children: React.ReactNode }) {
  if (!href) {
    return (
      <button type="button" disabled title="Bientôt disponible" className={`${className} cursor-not-allowed opacity-60`}>
        {children}
      </button>
    );
  }
  return (
    <a href={href} className={className}>
      {children}
    </a>
  );
}
