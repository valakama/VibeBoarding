import { describe, expect, it } from "vitest";

import { filterWikiPages, wikiPageHref, type WikiPage } from "./search";

const PAGES: WikiPage[] = [
  { id: "p1", title: "Charte front", content: "Composants React, accessibilité et tests.", source: "Notion", url: null },
  { id: "p2", title: "Absences et congés", content: "Pose tes congés dans Lucca.", source: "Notion", url: null },
  { id: "p3", title: "Sécurité et bonnes pratiques", content: "Active le VPN hors du bureau.", source: "Notion", url: null },
];

describe("filterWikiPages", () => {
  it("garde toutes les pages sans recherche", () => {
    expect(filterWikiPages(PAGES, "   ")).toHaveLength(3);
  });

  it("cherche dans le titre et le contenu, sans tenir compte des accents ni de la casse", () => {
    expect(filterWikiPages(PAGES, "conges").map((p) => p.id)).toEqual(["p2"]);
    expect(filterWikiPages(PAGES, "SECURITE").map((p) => p.id)).toEqual(["p3"]);
    expect(filterWikiPages(PAGES, "vpn").map((p) => p.id)).toEqual(["p3"]);
  });

  it("exige tous les mots de la recherche", () => {
    expect(filterWikiPages(PAGES, "charte tests").map((p) => p.id)).toEqual(["p1"]);
    expect(filterWikiPages(PAGES, "charte lucca")).toEqual([]);
  });
});

describe("wikiPageHref", () => {
  it("ouvre la page dans le lecteur de /wiki", () => {
    expect(wikiPageHref("p1")).toBe("/wiki?page=p1");
  });
});
