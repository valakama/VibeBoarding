// Contrôle léger avant le rendu : sans cookie de session, une route protégée
// renvoie vers /connexion. La vraie vérification reste requireRole() dans les pages.
import { getSessionCookie } from "better-auth/cookies";
import { NextResponse, type NextRequest } from "next/server";

import { demoAccess, demoAccessCookieValue } from "@/lib/auth/demo-mode";
import { isPublicPath } from "@/lib/auth/routing";

/** Cookie posé après une première visite avec la bonne `?cle=`. */
const DEMO_ACCESS_COOKIE = "vb_demo_access";
const DEMO_ACCESS_KEY_PARAM = "cle";
const DEMO_ACCESS_MAX_AGE_SECONDS = 12 * 60 * 60;

function isDemoPath(pathname: string): boolean {
  return pathname === "/demo" || pathname.startsWith("/demo/");
}

/**
 * Avec DEMO_ACCESS_KEY définie, /demo/** exige la clé (une fois, puis un cookie).
 * Renvoie la réponse à donner, ou `null` pour laisser passer.
 */
function guardDemo(request: NextRequest): NextResponse | null {
  const configuredKey = process.env.DEMO_ACCESS_KEY;
  const decision = demoAccess({
    configuredKey,
    providedKey: request.nextUrl.searchParams.get(DEMO_ACCESS_KEY_PARAM),
    cookieValue: request.cookies.get(DEMO_ACCESS_COOKIE)?.value,
  });

  // 404 : on ne révèle pas que la démo existe.
  if (decision === "deny") return new NextResponse(null, { status: 404 });
  if (decision !== "grant" || !configuredKey) return null;

  // La clé ne reste ni dans l'historique ni dans les journaux.
  const withoutKey = request.nextUrl.clone();
  withoutKey.searchParams.delete(DEMO_ACCESS_KEY_PARAM);
  const response = NextResponse.redirect(withoutKey);
  response.cookies.set(DEMO_ACCESS_COOKIE, demoAccessCookieValue(configuredKey), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: DEMO_ACCESS_MAX_AGE_SECONDS,
  });
  return response;
}

export function proxy(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;

  if (isDemoPath(pathname)) {
    const blocked = guardDemo(request);
    if (blocked) return blocked;
  }

  // /demo/login?as=<email> ouvre la session : c'est une route (cookies), pas la page.
  if (pathname === "/demo/login" && searchParams.has("as")) {
    const target = new URL("/demo/login/session", request.url);
    target.search = request.nextUrl.search;
    return NextResponse.rewrite(target);
  }

  if (isPublicPath(pathname) || getSessionCookie(request)) return NextResponse.next();
  return NextResponse.redirect(new URL("/connexion", request.url));
}

export const config = {
  // Ni les fichiers statiques, ni les icônes, ni les images de /public.
  matcher: [
    "/((?!_next/static|_next/image|favicon\.ico|icon\.svg|apple-icon\.png|.*\.(?:svg|png|jpe?g|gif|webp|ico|txt|xml|woff2?)$).*)",
  ],
};
