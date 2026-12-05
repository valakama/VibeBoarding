// @vitest-environment node
import { describe, expect, it } from "vitest";

import { demoAccess } from "./demo-mode";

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
});
