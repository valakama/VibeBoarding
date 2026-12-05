import { describe, expect, it } from "vitest";
import { classifyChanges } from "./tdd.mjs";

describe("classifyChanges", () => {
  it("sépare code de production et tests", () => {
    expect(
      classifyChanges([
        "src/lib/domain/retards.ts",
        "src/lib/domain/retards.test.ts",
        "scripts/harness/lib/claim.mjs",
        "scripts/harness/lib/claim.test.mjs",
        "src/app/__tests__/page.tsx",
      ]),
    ).toEqual({
      production: ["src/lib/domain/retards.ts", "scripts/harness/lib/claim.mjs"],
      tests: ["src/lib/domain/retards.test.ts", "scripts/harness/lib/claim.test.mjs", "src/app/__tests__/page.tsx"],
    });
  });

  it("compte tout le dossier e2e de Playwright comme des tests", () => {
    expect(classifyChanges(["src/features/accueil/AccueilHeader.tsx", "e2e/accueil.spec.ts", "e2e/helpers/login.ts"])).toEqual({
      production: ["src/features/accueil/AccueilHeader.tsx"],
      tests: ["e2e/accueil.spec.ts", "e2e/helpers/login.ts"],
    });
  });

  it("ignore ce qui n'est pas du code testable", () => {
    expect(
      classifyChanges([
        "README.md",
        "docs/engineering/tests.md",
        "src/app/globals.css",
        "src/components/ui/button.tsx",
        "src/test/setup.ts",
        "src/types/env.d.ts",
        "package.json",
      ]),
    ).toEqual({ production: [], tests: [] });
  });

  it("normalise les séparateurs Windows", () => {
    expect(classifyChanges(["src\\hooks\\use-mobile.ts"]).production).toEqual(["src/hooks/use-mobile.ts"]);
  });
});
