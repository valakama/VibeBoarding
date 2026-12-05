export type HttpHeader = { key: string; value: string };

/**
 * En-têtes de sécurité envoyés sur toutes les routes (appliqués par `next.config.ts`).
 */
export function securityHeaders(_options: { production: boolean }): HttpHeader[] {
  return [
    { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
    { key: "X-Frame-Options", value: "DENY" },
  ];
}
