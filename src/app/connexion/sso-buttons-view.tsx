import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

import { GoogleButton } from "./google-button";

const BASE = "flex h-14 items-center justify-center gap-3 rounded-2xl font-semibold transition-colors";
const PRIMARY = cn(BASE, "bg-primary text-primary-foreground hover:bg-primary-hover");
const SECONDARY = cn(BASE, "border border-input bg-card text-card-foreground hover:border-primary");
const DEMO = cn(BASE, "border border-dashed border-input text-muted-foreground hover:border-primary hover:text-foreground");

export type SsoButtonsViewProps = {
  /** Client OAuth Google configuré (#40). */
  googleEnabled: boolean;
  /** DEMO_MODE=true : bouton dédié vers le sélecteur de personnages. */
  demoMode: boolean;
};

/** Boutons SSO de la planche : chaque bouton fait ce qu'il annonce, sinon il est désactivé. */
export function SsoButtonsView({ googleEnabled, demoMode }: SsoButtonsViewProps) {
  const google = (
    <>
      <span aria-hidden="true" className="grid size-6 place-items-center rounded-full bg-card text-[13px] font-extrabold text-foreground">
        G
      </span>
      Continuer avec Google
    </>
  );
  return (
    <div className="flex flex-col gap-3">
      {googleEnabled ? (
        <GoogleButton className={PRIMARY}>{google}</GoogleButton>
      ) : (
        <SoonButton className={PRIMARY}>{google}</SoonButton>
      )}
      <SoonButton className={SECONDARY}>
        <span aria-hidden="true" className="grid size-6 place-items-center rounded-md bg-primary text-[13px] font-extrabold text-primary-foreground">
          M
        </span>
        Continuer avec Microsoft
      </SoonButton>
      <SoonButton className={SECONDARY}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="8" cy="15" r="4" />
          <path d="M11 12l9-9M17 6l3 3M15 8l2 2" />
        </svg>
        Autre SSO (Okta, Azure AD…)
      </SoonButton>
      {demoMode && (
        <a href="/demo/login" className={DEMO}>
          Mode démo : choisir un personnage
        </a>
      )}
    </div>
  );
}

function SoonButton({ className, children }: { className: string; children: ReactNode }) {
  return (
    <button type="button" disabled title="Bientôt disponible" className={cn(className, "cursor-not-allowed opacity-60")}>
      {children}
    </button>
  );
}
