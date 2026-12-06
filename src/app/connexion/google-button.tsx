"use client";
// « Continuer avec Google » : lance le vrai OAuth Better Auth (#31).
import { useState, type ReactNode } from "react";

import { authClient } from "@/lib/auth/client";

/** Après Google : /connexion/suite calcule la page d'arrivée ; un refus revient sur /connexion?error=…. */
const CALLBACK_URL = "/connexion/suite";
const ERROR_CALLBACK_URL = "/connexion";

export function GoogleButton({ className, children }: { className: string; children: ReactNode }) {
  const [pending, setPending] = useState(false);

  async function signIn() {
    setPending(true);
    const { error } = await authClient.signIn.social({
      provider: "google",
      callbackURL: CALLBACK_URL,
      errorCallbackURL: ERROR_CALLBACK_URL,
    });
    if (error) setPending(false);
  }

  return (
    <button type="button" onClick={signIn} disabled={pending} aria-busy={pending} className={className}>
      {children}
    </button>
  );
}
