import { connection } from "next/server";

import { isDemoMode } from "@/lib/auth/demo-mode";
import { googleCredentials } from "@/lib/auth/sso";

import { SsoButtonsView } from "./sso-buttons-view";

/** Boutons SSO : Google réel s'il est configuré (#31), bouton démo si DEMO_MODE=true. */
export async function SsoButtons() {
  await connection();
  return <SsoButtonsView googleEnabled={googleCredentials(process.env) !== null} demoMode={isDemoMode()} />;
}
