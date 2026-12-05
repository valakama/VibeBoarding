// GET /deconnexion : ferme la session Better Auth puis renvoie vers /connexion.
import { NextResponse, type NextRequest } from "next/server";

import { auth } from "@/lib/auth/auth";
import { SIGN_IN_PATH } from "@/lib/auth/session";

async function signOut(request: NextRequest) {
  const result = await auth.api.signOut({ headers: request.headers, asResponse: true });
  const response = NextResponse.redirect(new URL(SIGN_IN_PATH, request.url), 303);
  for (const cookie of result.headers.getSetCookie()) response.headers.append("set-cookie", cookie);
  return response;
}

export { signOut as GET, signOut as POST };
