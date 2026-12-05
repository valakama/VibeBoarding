import { describe, expect, it } from "vitest";

import { securityHeaders } from "./headers";

function headerValue(production: boolean, key: string): string | undefined {
  return securityHeaders({ production }).find((header) => header.key === key)?.value;
}

function cspDirectives(production: boolean): string[] {
  return (headerValue(production, "Content-Security-Policy") ?? "").split("; ");
}

describe("securityHeaders", () => {
  it("interdit l'intégration dans un cadre", () => {
    expect(cspDirectives(false)).toContain("frame-ancestors 'none'");
    expect(headerValue(false, "X-Frame-Options")).toBe("DENY");
  });

  it("bloque les plugins et le détournement de <base>", () => {
    expect(cspDirectives(false)).toEqual(expect.arrayContaining(["object-src 'none'", "base-uri 'self'"]));
  });

  it("interdit le reniflage de type et limite le référent envoyé aux sites tiers", () => {
    expect(headerValue(false, "X-Content-Type-Options")).toBe("nosniff");
    expect(headerValue(false, "Referrer-Policy")).toBe("strict-origin-when-cross-origin");
  });
});
