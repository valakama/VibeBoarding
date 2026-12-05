// @vitest-environment node
import { describe, expect, it } from "vitest";

import { demoAccess } from "./demo-mode";

describe("demoAccess", () => {
  it("sans clé configurée, la démo est ouverte", () => {
    expect(demoAccess({ configuredKey: undefined })).toBe("open");
    expect(demoAccess({ configuredKey: "" })).toBe("open");
  });
});
