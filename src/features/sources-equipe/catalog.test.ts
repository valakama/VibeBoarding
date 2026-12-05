import { describe, expect, it } from "vitest";

import {
  catalogForTeam,
  filterReadableTeamItems,
  findCatalogEntry,
  isCatalogEntryAdded,
} from "./catalog";

describe("catalogForTeam", () => {
  it("propose le canal #produit-front et un espace Notion pour l'équipe Produit", () => {
    const entries = catalogForTeam("Produit");
    const slackFront = entries.find((e) => e.title === "#produit-front");
    const notionTeam = entries.find((e) => e.provider === "notion");

    expect(slackFront).toBeDefined();
    expect(slackFront?.provider).toBe("slack");
    expect(slackFront?.items.length).toBeGreaterThan(0);
    expect(notionTeam).toBeDefined();
  });

  it("adapte le catalogue au nom d'une autre équipe (ex. Sales)", () => {
    const entries = catalogForTeam("Sales");
    expect(entries.some((e) => e.title === "#produit-front")).toBe(false);
    expect(entries.some((e) => e.provider === "slack" && e.title.includes("sales"))).toBe(true);
    expect(entries.some((e) => e.provider === "notion" && e.title.includes("Sales"))).toBe(true);
  });

  it("retrouve une entrée par clé et détecte si elle est déjà ajoutée", () => {
    const entry = findCatalogEntry("Produit", "slack-produit-front");
    expect(entry?.title).toBe("#produit-front");
    expect(isCatalogEntryAdded(entry!, [{ summary: "#produit-front" }])).toBe(true);
    expect(isCatalogEntryAdded(entry!, [{ summary: "Espace Notion Produit" }])).toBe(false);
  });
});

describe("filterReadableTeamItems", () => {
  it("rend #produit-front visible pour un onboardé Produit, mais pas pour un onboardé Sales", () => {
    const connections = [
      {
        teamId: "team-produit",
        status: "connected" as const,
        items: [
          { id: "c1", parentId: null, kind: "channel" as const, title: "#produit-front", enabledForAi: true },
          { id: "m1", parentId: "c1", kind: "message" as const, title: "Conventions React", enabledForAi: true },
          { id: "m2", parentId: "c1", kind: "message" as const, title: "Notes internes", enabledForAi: false },
        ],
      },
    ];

    const forProduit = filterReadableTeamItems(connections, "team-produit");
    const forSales = filterReadableTeamItems(connections, "team-sales");

    expect(forProduit.map((i) => i.title)).toEqual(["#produit-front", "Conventions React"]);
    expect(forSales).toEqual([]);
  });
});
