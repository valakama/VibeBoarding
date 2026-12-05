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
});
