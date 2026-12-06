import { describe, expect, it } from "vitest";

import { bubbleSideFor, tourTargetForStep } from "./tour";

describe("tourTargetForStep", () => {
  it.each([
    [1, "parcours"],
    [2, "missions"],
    [3, "agenda"],
    [4, "qui-fait-quoi"],
  ] as const)("l'étape %i vise la carte %s", (step, target) => {
    expect(tourTargetForStep(step)).toBe(target);
  });

  it.each([0, 5, -1, 2.5])("l'étape %s ne vise aucune carte", (step) => {
    expect(tourTargetForStep(step)).toBeNull();
  });
});

describe("bubbleSideFor", () => {
  it("met la bulle sous la carte Parcours, en haut de page", () => {
    expect(bubbleSideFor("parcours")).toBe("below");
  });

  it.each(["missions", "agenda", "qui-fait-quoi"] as const)(
    "met la bulle au-dessus de la carte %s, pour qu'une carte haute ne la pousse pas hors de l'écran",
    (target) => {
      expect(bubbleSideFor(target)).toBe("above");
    },
  );
});
