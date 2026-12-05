import { describe, expect, it } from "vitest";
import {
  buildBranchName,
  findClosingIssueRefs,
  isProtectedBranch,
  parseBranchName,
  slugify,
  validatePrTitle,
} from "./conventions.mjs";

describe("slugify", () => {
  it("met en minuscules, retire les accents et remplace la ponctuation par des tirets", () => {
    expect(slugify("Connexion SSO (Google) — l'onboardé")).toBe("connexion-sso-google-l-onboarde");
  });

  it("transforme les ligatures françaises", () => {
    expect(slugify("Cœur de l'œuvre")).toBe("coeur-de-l-oeuvre");
  });

  it("coupe au dernier mot entier sans dépasser la longueur maximale", () => {
    const slug = slugify("Afficher le parcours personnalisé du nouvel arrivant", 30);
    expect(slug).toBe("afficher-le-parcours");
    expect(slug.length).toBeLessThanOrEqual(30);
  });

  it("tronque un mot unique trop long", () => {
    expect(slugify("anticonstitutionnellement", 10)).toBe("anticonsti");
  });

  it("renvoie 'ticket' quand il ne reste aucun caractère utilisable", () => {
    expect(slugify("🎉 !!! ???")).toBe("ticket");
  });
});

describe("buildBranchName", () => {
  it("assemble le numéro du ticket et le slug de son titre", () => {
    expect(buildBranchName({ issueNumber: 17, title: "Accueil onboardé : en-tête, parcours" })).toBe(
      "17-accueil-onboarde-en-tete-parcours",
    );
  });

  it("refuse un numéro de ticket invalide", () => {
    expect(() => buildBranchName({ issueNumber: 0, title: "x" })).toThrow(/ticket invalide/i);
  });
});

describe("parseBranchName", () => {
  it("extrait le numéro du ticket et le slug d'une branche conforme", () => {
    expect(parseBranchName("42-crash-au-login")).toEqual({ issueNumber: 42, slug: "crash-au-login" });
  });

  it.each([
    ["main"],
    ["feat/ci"],
    ["feat/12-truc"],
    ["12"],
    ["012-truc"],
    ["12-Truc"],
    ["12-truc--double"],
    ["12-truc-"],
    ["worktree-12-truc"],
  ])("renvoie null pour la branche non conforme %s", (name) => {
    expect(parseBranchName(name)).toBeNull();
  });
});

describe("isProtectedBranch", () => {
  it.each(["main", "master"])("considère %s comme protégée", (name) => {
    expect(isProtectedBranch(name)).toBe(true);
  });

  it("ne protège pas une branche de travail", () => {
    expect(isProtectedBranch("12-truc")).toBe(false);
  });
});

describe("validatePrTitle", () => {
  it("accepte un titre en français, tel que l'équipe les écrit", () => {
    expect(validatePrTitle("Ajoute le favicon et le logo de Bado")).toEqual({ valid: true, errors: [] });
  });

  it("refuse un titre vide", () => {
    expect(validatePrTitle("  ").errors).toContain("Le titre est vide.");
  });

  it("refuse un titre de plus de 100 caractères", () => {
    expect(validatePrTitle("a".repeat(101)).errors[0]).toMatch(/101 caractères/);
  });

  it.each(["WIP accueil", "[WIP] accueil", "Draft: accueil", "brouillon : accueil", "[Brouillon] accueil"])("refuse le titre provisoire « %s »", (title) => {
    expect(validatePrTitle(title).errors[0]).toMatch(/--draft/);
  });

  it("n'est pas dupé par un mot qui commence comme wip", () => {
    expect(validatePrTitle("Wipe les sessions expirées").valid).toBe(true);
  });
});

describe("findClosingIssueRefs", () => {
  it("trouve les numéros d'issue fermées par les mots-clés GitHub", () => {
    const body = "Closes #12\nfixes #7, et Resolves: #30.\nVoir aussi #99";
    expect(findClosingIssueRefs(body)).toEqual([12, 7, 30]);
  });

  it("accepte la forme qualifiée owner/repo#n", () => {
    expect(findClosingIssueRefs("Closes valakama/VibeBoarding#8")).toEqual([8]);
  });

  it("ignore les doublons et les textes vides", () => {
    expect(findClosingIssueRefs("closes #3 closes #3")).toEqual([3]);
    expect(findClosingIssueRefs(undefined)).toEqual([]);
  });
});

describe("validatePrTitle — vocabulaire métier (revue adversariale)", () => {
  it.each(["Brouillon de parcours : validation par le manager", "Draft ready : statut du parcours"])("accepte « %s »", (title) => {
    expect(validatePrTitle(title).valid).toBe(true);
  });
});
