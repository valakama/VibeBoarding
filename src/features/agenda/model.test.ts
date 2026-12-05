import { describe, expect, it } from "vitest";

import { buildAgendaItems, type AgendaEventInput } from "./model";

const EVENTS: AgendaEventInput[] = [
  {
    id: "e1",
    title: "Point d'équipe Produit",
    startsAt: new Date("2026-12-07T08:30:00Z"), // 09:30 Paris (UTC+1)
    endsAt: new Date("2026-12-07T09:00:00Z"),
    location: "Google Meet",
    mission: null,
  },
  {
    id: "e2",
    title: "Formation sécurité et accès",
    startsAt: new Date("2026-12-08T13:00:00Z"), // 14:00 Paris
    endsAt: new Date("2026-12-08T14:00:00Z"),
    location: "Salle Orion",
    mission: { id: "m1", title: "Configurer ton environnement de développement" },
  },
];

describe("buildAgendaItems", () => {
  it("formate la date, l'horaire Paris, le lieu et la mission liée", () => {
    const items = buildAgendaItems(EVENTS);

    expect(items).toHaveLength(2);
    expect(items[0]).toEqual({
      id: "e1",
      weekday: "LUN.",
      dayOfMonth: "7",
      isNext: true,
      title: "Point d'équipe Produit",
      meta: "09:30 – 10:00 · Google Meet",
      mission: null,
    });
    expect(items[1]).toEqual({
      id: "e2",
      weekday: "MAR.",
      dayOfMonth: "8",
      isNext: false,
      title: "Formation sécurité et accès",
      meta: "14:00 – 15:00 · Salle Orion",
      mission: {
        id: "m1",
        label: "Mission : Configurer ton environnement de développement",
        href: "/missions/m1",
      },
    });
  });

  it("gère l'absence de lieu et une liste vide", () => {
    expect(buildAgendaItems([])).toEqual([]);
    const [item] = buildAgendaItems([
      {
        id: "e3",
        title: "Café d'équipe",
        startsAt: new Date("2026-12-10T10:00:00Z"),
        endsAt: new Date("2026-12-10T10:30:00Z"),
        location: null,
        mission: null,
      },
    ]);
    expect(item.meta).toBe("11:00 – 11:30");
  });
});
