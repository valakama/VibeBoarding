import { describe, expect, it } from "vitest";

import {
  canDeleteObjective,
  resolveTagColorToken,
  TAG_PALETTE_OPTIONS,
  validateObjectiveInput,
  validateTagInput,
} from "./model";

describe("validateObjectiveInput", () => {
  it("refuse un titre vide ou composé d'espaces", () => {
    expect(validateObjectiveInput({ title: "   ", description: "" })).toEqual({
      ok: false,
      error: "Le titre de l'objectif est obligatoire.",
    });
  });

  it("nettoie le titre et normalise une description vide en null", () => {
    expect(
      validateObjectiveInput({
        title: "  Livrer la v3 du tableau de bord  ",
        description: "   ",
      }),
    ).toEqual({
      ok: true,
      data: { title: "Livrer la v3 du tableau de bord", description: null },
    });
  });
});

describe("canDeleteObjective", () => {
  it("autorise la suppression quand aucune mission n'est rattachée", () => {
    expect(canDeleteObjective(0)).toEqual({ allowed: true });
  });

  it("refuse la suppression avec un message explicite si des missions sont rattachées", () => {
    const single = canDeleteObjective(1);
    expect(single.allowed).toBe(false);
    if (!single.allowed) expect(single.reason).toContain("1 mission");

    const many = canDeleteObjective(3);
    expect(many.allowed).toBe(false);
    if (!many.allowed) expect(many.reason).toContain("3 missions");
  });
});

describe("validateTagInput", () => {
  it("refuse un libellé vide ou un doublon insensible à la casse et aux accents", () => {
    expect(
      validateTagInput({ label: "  ", color: "brand", existingLabels: ["Culture"] }),
    ).toEqual({ ok: false, error: "Le libellé du tag est obligatoire." });

    expect(
      validateTagInput({ label: "equipe", color: "success", existingLabels: ["Équipe"] }),
    ).toEqual({ ok: false, error: "Un tag « Équipe » existe déjà dans l'équipe." });
  });

  it("autorise la conservation du même libellé lors de la modification", () => {
    expect(
      validateTagInput({
        label: "Équipe",
        color: "info",
        existingLabels: ["Culture", "Équipe"],
        currentLabel: "Équipe",
      }),
    ).toEqual({ ok: true, data: { label: "Équipe", color: "info" } });
  });

  it("retombe sur la couleur de marque par défaut si la couleur est inconnue", () => {
    expect(
      validateTagInput({
        label: "Sécurité",
        color: "inconnue",
        existingLabels: [],
      }),
    ).toEqual({ ok: true, data: { label: "Sécurité", color: TAG_PALETTE_OPTIONS[0].key } });
  });
});

describe("resolveTagColorToken", () => {
  it("reconnaît les couleurs hex du seed et les clés de palette", () => {
    expect(resolveTagColorToken("#7A2E5A").key).toBe("brand");
    expect(resolveTagColorToken("#2563EB").key).toBe("info");
    expect(resolveTagColorToken("#1B6B43").key).toBe("success");
    expect(resolveTagColorToken("#B45309").key).toBe("warning");
    expect(resolveTagColorToken("accent").key).toBe("accent");
    expect(resolveTagColorToken(null).key).toBe("brand");
  });
});
