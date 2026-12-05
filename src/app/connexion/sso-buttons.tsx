import { connection } from "next/server";
import type { ReactNode } from "react";

import { isDemoMode } from "@/lib/auth/demo-mode";
import { cn } from "@/lib/utils";

const BASE = "flex h-14 items-center justify-center gap-3 rounded-2xl font-semibold transition-colors";
const PRIMARY = cn(BASE, "bg-primary text-primary-foreground hover:bg-primary-hover");
const SECONDARY = cn(BASE, "border border-input bg-card text-card-foreground hover:border-primary");

/**
 * Boutons SSO de la planche. En mode démo, ils ouvrent le sélecteur de personnages ;
 * le vrai OAuth Google (#31) et Microsoft (#34) viendra ensuite.
 */
export async function SsoButtons() {
  await connection();
  const href = isDemoMode() ? "/demo/login" : undefined;
  return (
    <div className="flex flex-col gap-3">
      <SsoLink href={href} className={PRIMARY}>
        <span aria-hidden="true" className="grid size-6 place-items-center rounded-full bg-card text-[13px] font-extrabold text-foreground">
          G
        </span>
        Continuer avec Google
      </SsoLink>
      <SsoLink href={href} className={SECONDARY}>
        <span aria-hidden="true" className="grid size-6 place-items-center rounded-md bg-primary text-[13px] font-extrabold text-primary-foreground">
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

function SsoLink({ href, className, children }: { href?: string; className: string; children: ReactNode }) {
  if (!href) {
    return (
      <button type="button" disabled title="Bientôt disponible" className={cn(className, "cursor-not-allowed opacity-60")}>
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
