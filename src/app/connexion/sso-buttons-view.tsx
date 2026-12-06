import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

import { GoogleButton } from "./google-button";

const BASE =
  "flex h-13 items-center justify-center gap-3 rounded-full px-5 font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";
const PRIMARY = cn(BASE, "bg-primary text-primary-foreground hover:bg-primary-hover");
const SECONDARY = cn(BASE, "border border-input bg-background text-foreground hover:border-primary hover:bg-muted/50");
const DEMO = cn(
  BASE,
  "border border-dashed border-primary/40 bg-secondary/40 text-secondary-foreground hover:border-primary hover:bg-secondary",
);

export type SsoButtonsViewProps = {
  /** Client OAuth Google configuré (#40). */
  googleEnabled: boolean;
  /** DEMO_MODE=true : bouton dédié vers le sélecteur de personnages. */
  demoMode: boolean;
};

function GoogleIcon() {
  return (
    <span aria-hidden="true" className="grid size-6 shrink-0 place-items-center rounded-full bg-white shadow-2xs">
      <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true">
        <path
          fill="#4285F4"
          d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
        />
        <path
          fill="#34A853"
          d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
        />
        <path
          fill="#FBBC05"
          d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
        />
        <path
          fill="#EA4335"
          d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
        />
      </svg>
    </span>
  );
}

function MicrosoftIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 21 21" aria-hidden="true" className="shrink-0">
      <rect x="1" y="1" width="9" height="9" fill="#F25022" />
      <rect x="11" y="1" width="9" height="9" fill="#7FBA00" />
      <rect x="1" y="11" width="9" height="9" fill="#00A4EF" />
      <rect x="11" y="11" width="9" height="9" fill="#FFB900" />
    </svg>
  );
}

/** Boutons SSO de la planche : chaque bouton fait ce qu'il annonce, sinon il est désactivé. */
export function SsoButtonsView({ googleEnabled, demoMode }: SsoButtonsViewProps) {
  const google = (
    <>
      <GoogleIcon />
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
        <MicrosoftIcon />
        Continuer avec Microsoft
      </SoonButton>
      <SoonButton className={SECONDARY}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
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
