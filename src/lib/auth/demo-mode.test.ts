// @vitest-environment node
import { describe, expect, it } from "vitest";

import { demoAccess, demoAccessCookieValue } from "./demo-mode";

describe("demoAccess", () => {
  it("sans clé configurée, la démo est ouverte", () => {
    expect(demoAccess({ configuredKey: undefined })).toBe("open");
    expect(demoAccess({ configuredKey: "" })).toBe("open");
  });

  it("une clé fournie correcte accorde l'accès", () => {
    expect(demoAccess({ configuredKey: "secret", providedKey: "secret" })).toBe("grant");
  });

  it("une clé fournie fausse est refusée", () => {
    expect(demoAccess({ configuredKey: "secret", providedKey: "secreT" })).toBe("deny");
    expect(demoAccess({ configuredKey: "secret", providedKey: "secret-plus-long" })).toBe("deny");
    expect(demoAccess({ configuredKey: "secret", providedKey: "" })).toBe("deny");
    expect(demoAccess({ configuredKey: "secret" })).toBe("deny");
  });

  it("un cookie valide autorise", () => {
    const cookieValue = demoAccessCookieValue("secret");
    expect(demoAccess({ configuredKey: "secret", cookieValue })).toBe("allow");
  });

  it("un cookie falsifié est refusé", () => {
    expect(demoAccess({ configuredKey: "secret", cookieValue: "secret" })).toBe("deny");
    expect(demoAccess({ configuredKey: "secret", cookieValue: demoAccessCookieValue("autre") })).toBe(
      "deny",
    );
    expect(demoAccess({ configuredKey: "secret", cookieValue: "" })).toBe("deny");
  });
});

describe("demoAccessCookieValue", () => {
  it("ne contient jamais la clé en clair", () => {
    const value = demoAccessCookieValue("secret");
    expect(value).toMatch(/^[0-9a-f]{64}$/);
    expect(value).not.toContain("secret");
  });
});
