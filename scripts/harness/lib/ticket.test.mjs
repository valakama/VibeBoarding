import { dependenciesOf, describe, expect, it } from "vitest";
import { dependenciesOf, findOverlaps, isOwned, itemsOf, ownedPaths, sectionOf, ticketBrief } from "./ticket.mjs";

const BODY = `## Contexte
Accueil de l'onboardé.

## Critères d’acceptation
- [ ] L'en-tête affiche le prénom.
- [x] Les missions du jour sont listées.

## Tests
- Playwright : loginAs puis visite de /accueil.

## Fichiers
**Possède** : \`src/features/accueil/**\`, \`src/app/(onboardee)/accueil/page.tsx\`. Lit \`src/lib/domain/\` sans le modifier.

## Dépendances
Bloqué par #7, #8.

---
**Prendre ce ticket** : commande \`/ticket\`.`;

describe("sectionOf", () => {
  it("renvoie le contenu d'une section jusqu'au titre suivant", () => {
    expect(sectionOf(BODY, "Contexte")).toBe("Accueil de l'onboardé.");
  });

  it("s'arrête à une ligne horizontale et tolère l'apostrophe typographique", () => {
    expect(sectionOf(BODY, "Dépendances")).toBe("Bloqué par #7, #8.");
    expect(sectionOf(BODY, "Critères d'acceptation")).toContain("prénom");
  });

  it("renvoie null quand la section ou le corps manque", () => {
    expect(sectionOf(BODY, "Maquette")).toBeNull();
    expect(sectionOf(null, "Fichiers")).toBeNull();
  });
});

describe("ownedPaths", () => {
  it("lit les chemins de la phrase « Possède », sans ceux qui sont seulement lus", () => {
    expect(ownedPaths(BODY)).toEqual(["src/features/accueil/**", "src/app/(onboardee)/accueil/page.tsx"]);
  });

  it("garde les chemins qui contiennent des points et les mentions « peut modifier »", () => {
    const body =
      "## Fichiers\n**Possède** : `package.json`, `src/lib/auth/auth.ts` (provisoire, repris par #10) ; peut modifier `src/features/wiki/**` (#18 fusionné).";
    expect(ownedPaths(body)).toEqual(["package.json", "src/lib/auth/auth.ts", "src/features/wiki/**"]);
  });

  it("ignore le code qui n'est pas un chemin et renvoie [] sans section Fichiers", () => {
    expect(ownedPaths("## Fichiers\n**Possède** : `humain`, `docs/x.md`.")).toEqual(["docs/x.md"]);
    expect(ownedPaths("## Contexte\nRien.")).toEqual([]);
  });
});

describe("itemsOf et ticketBrief", () => {
  it("retire puces et cases à cocher", () => {
    expect(itemsOf("- [ ] a\n* [x] b\n- c\n\n")).toEqual(["a", "b", "c"]);
    expect(itemsOf(null)).toEqual([]);
  });

  it("résume fichiers, critères d'acceptation et tests du ticket", () => {
    expect(ticketBrief(BODY)).toEqual({
      owned: ["src/features/accueil/**", "src/app/(onboardee)/accueil/page.tsx"],
      criteria: ["L'en-tête affiche le prénom.", "Les missions du jour sont listées."],
      tests: ["Playwright : loginAs puis visite de /accueil."],
    });
  });
});

describe("isOwned", () => {
  const owned = ["src/features/accueil/**", "src/app/manager/onboardes/[id]/page.tsx", "e2e/fixtures/organigramme*.csv", "src/db/seed/"];

  it.each([
    "src/features/accueil/MissionsCard.tsx",
    "src/features/accueil/sous/dossier/a.ts",
    "src/app/manager/onboardes/[id]/page.tsx",
    "e2e/fixtures/organigramme-valide.csv",
    "src/db/seed/files/cv.pdf",
  ])("reconnaît %s comme possédé", (path) => {
    expect(isOwned(path, owned)).toBe(true);
  });

  it.each([
    "src/features/accueil-v2/a.tsx",
    "src/app/manager/onboardes/x/page.tsx",
    "e2e/fixtures/sous/organigramme.csv",
    "package.json",
  ])("refuse %s", (path) => {
    expect(isOwned(path, owned)).toBe(false);
  });

  it("gère les alternatives entre accolades et les chemins Windows", () => {
    expect(isOwned("src\\features\\accueil\\A.tsx", ["src/features/accueil/{A,B}.tsx"])).toBe(true);
    expect(isOwned("src/features/accueil/C.tsx", ["src/features/accueil/{A,B}.tsx"])).toBe(false);
    expect(isOwned("a,b.txt", ["a,b.txt"])).toBe(true);
  });

  it("couvre « **/ » au milieu d'un chemin, y compris sans dossier intermédiaire", () => {
    expect(isOwned("src/a/x.test.ts", ["src/**/*.test.ts"])).toBe(true);
    expect(isOwned("src/x.test.ts", ["src/**/*.test.ts"])).toBe(true);
    expect(isOwned("src/a/b?.ts", ["src/a/b?.ts"])).toBe(true);
  });
});

describe("findOverlaps", () => {
  it("détecte un même dossier possédé par deux tickets (#10 et #31 sur l'authentification)", () => {
    expect(findOverlaps(["src/lib/auth/**", "src/app/connexion/**"], ["src/lib/auth/**"])).toEqual([
      ["src/lib/auth/**", "src/lib/auth/**"],
    ]);
  });

  it("détecte un fichier précis contenu dans le dossier d'un autre ticket, dans les deux sens", () => {
    expect(findOverlaps(["src/lib/auth/session.ts"], ["src/lib/auth/**"])).toHaveLength(1);
    expect(findOverlaps(["src/app/(onboardee)/**"], ["src/app/(onboardee)/accueil/page.tsx"])).toHaveLength(1);
  });

  it("compare deux globs par leur préfixe commun", () => {
    expect(findOverlaps(["e2e/fixtures/organigramme*.csv"], ["e2e/fixtures/**"])).toHaveLength(1);
    expect(findOverlaps(["e2e/**"], ["e2e/fixtures/organigramme*.csv"])).toHaveLength(1);
  });

  it("ne confond pas des dossiers voisins ni des fichiers différents", () => {
    expect(findOverlaps(["src/features/agenda/**"], ["src/features/agenda-equipe/**"])).toEqual([]);
    expect(findOverlaps(["package.json"], ["pnpm-lock.yaml"])).toEqual([]);
    expect(findOverlaps(["package.json"], ["package.json"])).toHaveLength(1);
    expect(findOverlaps(["src/features/wiki/"], ["src/features/wiki/WikiCard.tsx"])).toHaveLength(1);
  });
});

describe("robustesse (revue adversariale)", () => {
  it("garde un fichier sans extension comme Dockerfile", () => {
    expect(ownedPaths("## Fichiers\n**Possède** : `Dockerfile`, `.dockerignore`.")).toEqual(["Dockerfile", ".dockerignore"]);
  });

  it("lit les tickets dont celui-ci dépend", () => {
    expect(dependenciesOf("## Dépendances\nBloqué par #7, #8.\n\n---\nVoir #99.")).toEqual([7, 8]);
    expect(dependenciesOf("## Contexte\nx")).toEqual([]);
  });
});
