// Contrôle léger avant le rendu : sans cookie de session, une route protégée
// renvoie vers /connexion. La vraie vérification reste requireRole() dans les pages.
import { getSessionCookie } from "better-auth/cookies";
import { NextResponse, type NextRequest } from "next/server";

import { demoAccess, demoAccessCookieValue } from "@/lib/auth/demo-mode";
import { isPublicPath } from "@/lib/auth/routing";

export function proxy(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;

  if (pathname === "/demo" || pathname.startsWith("/demo/")) {
    const configuredKey = process.env.DEMO_ACCESS_KEY;
    const decision = demoAccess({
      configuredKey,
      providedKey: searchParams.get("cle"),
      cookieValue: request.cookies.get("vb_demo_access")?.value,
    });
    if (decision === "deny") return new NextResponse(null, { status: 404 });
    if (decision === "grant" && configuredKey) {
      const clean = request.nextUrl.clone();
      clean.searchParams.delete("cle");
      const response = NextResponse.redirect(clean);
      response.cookies.set("vb_demo_access", demoAccessCookieValue(configuredKey), {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 12 * 60 * 60,
      });
      return response;
    }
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
