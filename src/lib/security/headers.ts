export type HttpHeader = { key: string; value: string };

// Pas de script-src ni de style-src : le script de palette en ligne et ceux de Next
// demanderaient des nonces par requête, incompatibles avec cacheComponents et la PPR.
const CSP_DIRECTIVES = ["frame-ancestors 'none'", "object-src 'none'", "base-uri 'self'"];

// Production seulement : le NAS sert en HTTPS, `pnpm dev` en HTTP.
const HSTS: HttpHeader = { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" };

/**
 * En-têtes de sécurité envoyés sur toutes les routes (appliqués par `next.config.ts`).
 */
export function securityHeaders({ production }: { production: boolean }): HttpHeader[] {
  const headers: HttpHeader[] = [
    { key: "Content-Security-Policy", value: CSP_DIRECTIVES.join("; ") },
    { key: "X-Frame-Options", value: "DENY" },
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  ];
  return production ? [...headers, HSTS] : headers;
}
