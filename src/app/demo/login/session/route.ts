// GET /demo/login?as=<email> (réécrit ici par src/proxy.ts) : ouvre la session
// du compte choisi puis redirige vers sa page d'arrivée.
import { connection, NextResponse, type NextRequest } from "next/server";

import { signInAsDemoUser } from "@/lib/auth/demo-login";
import { isDemoMode } from "@/lib/auth/demo-mode";

export async function GET(request: NextRequest) {
  await connection();
  if (!isDemoMode()) return new NextResponse("Connexion de démo désactivée.", { status: 404 });

  const email = request.nextUrl.searchParams.get("as");
  if (!email) return NextResponse.redirect(new URL("/demo/login", request.url));

  const signIn = await signInAsDemoUser(email, request.headers);
  if (!signIn) {
    const back = new URL("/demo/login", request.url);
    back.searchParams.set("inconnu", email);
    return NextResponse.redirect(back);
  }

  const response = NextResponse.redirect(new URL(signIn.homePath, request.url));
  for (const cookie of signIn.setCookies) response.headers.append("set-cookie", cookie);
  return response;
}
