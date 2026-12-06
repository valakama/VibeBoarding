import { describe, expect, it } from "vitest";

import { buttonVariants } from "./button";

describe("buttonVariants", () => {
  it("utilise une pilule de 40 px (h-10, px-4, rounded-full) par défaut", () => {
    const classes = buttonVariants();
    expect(classes).toContain("rounded-full");
    expect(classes).toContain("h-10");
    expect(classes).toContain("px-4");
    expect(classes).not.toContain("rounded-lg");
  });

  it("dimensionne sm à 32 px (h-8) et lg à 44 px (h-11) en gardant la forme pilule", () => {
    const sm = buttonVariants({ size: "sm" });
    expect(sm).toContain("h-8");
    expect(sm).toContain("rounded-full");

    const lg = buttonVariants({ size: "lg" });
    expect(lg).toContain("h-11");
    expect(lg).toContain("rounded-full");
  });

  it("conserve les tailles xs et icon* inchangées", () => {
    expect(buttonVariants({ size: "xs" })).toContain("h-6");
    expect(buttonVariants({ size: "icon" })).toContain("size-8");
    expect(buttonVariants({ size: "icon-xs" })).toContain("size-6");
    expect(buttonVariants({ size: "icon-sm" })).toContain("size-7");
    expect(buttonVariants({ size: "icon-lg" })).toContain("size-9");
  });
});
