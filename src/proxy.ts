// Contrôle léger avant le rendu : sans cookie de session, une route protégée
// renvoie vers /connexion. La vraie vérification reste requireRole() dans les pages.
import { getSessionCookie } from "better-auth/cookies";
import { NextResponse, type NextRequest } from "next/server";

import { demoAccess } from "@/lib/auth/demo-mode";
import { isPublicPath } from "@/lib/auth/routing";

export function proxy(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;

  if (pathname === "/demo" || pathname.startsWith("/demo/")) {
    const decision = demoAccess({ configuredKey: process.env.DEMO_ACCESS_KEY });
    if (decision === "deny") return new NextResponse(null, { status: 404 });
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
