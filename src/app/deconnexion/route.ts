// POST /deconnexion : ferme la session Better Auth puis renvoie vers /connexion.
import type { NextRequest } from "next/server";

import { auth } from "@/lib/auth/auth";
import { relativeRedirect } from "@/lib/auth/relative-redirect";
import { SIGN_IN_PATH } from "@/lib/auth/session";

async function signOut(request: NextRequest) {
  const result = await auth.api.signOut({ headers: request.headers, asResponse: true });
  const response = relativeRedirect(SIGN_IN_PATH, 303);
  for (const cookie of result.headers.getSetCookie()) response.headers.append("set-cookie", cookie);
  return response;
}

// Pas de GET : une image ou un lien tiers ne doit pas fermer la session (logout CSRF, #74). Next répond 405.
export { signOut as POST };
