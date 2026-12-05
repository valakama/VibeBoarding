// GET /demo/login?as=<email> (réécrit ici par src/proxy.ts) : ouvre la session
// du compte choisi puis redirige vers sa page d'arrivée.
import { connection, NextResponse, type NextRequest } from "next/server";

import { signInAsDemoUser } from "@/lib/auth/demo-login";
import { isDemoMode } from "@/lib/auth/demo-mode";
import { relativeRedirect } from "@/lib/auth/relative-redirect";

export async function GET(request: NextRequest) {
  await connection();
  if (!isDemoMode()) return new NextResponse("Connexion de démo désactivée.", { status: 404 });

  const email = request.nextUrl.searchParams.get("as");
  if (!email) return relativeRedirect("/demo/login");

  const signIn = await signInAsDemoUser(email, request.headers);
  if (!signIn) return relativeRedirect(`/demo/login?${new URLSearchParams({ inconnu: email })}`);

  const response = relativeRedirect(signIn.homePath);
  for (const cookie of signIn.setCookies) response.headers.append("set-cookie", cookie);
  return response;
}
