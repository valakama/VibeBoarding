import { describe, expect, it } from "vitest";

import { buildAgendaWeek, defaultWeekStart, parseWeekParam, type WeekEventInput } from "./week";

describe("defaultWeekStart", () => {
  it("prend le lundi de la semaine en cours", () => {
    expect(defaultWeekStart("2026-12-09")).toBe("2026-12-07"); // mercredi
    expect(defaultWeekStart("2026-12-07")).toBe("2026-12-07"); // lundi
    expect(defaultWeekStart("2026-12-11")).toBe("2026-12-07"); // vendredi
  });

  it("le week-end, montre la semaine qui vient", () => {
    expect(defaultWeekStart("2026-12-05")).toBe("2026-12-07"); // samedi
    expect(defaultWeekStart("2026-12-06")).toBe("2026-12-07"); // dimanche
  });
});

describe("parseWeekParam", () => {
  it("ramène une date valide à son lundi, sinon garde la semaine par défaut", () => {
    expect(parseWeekParam("2026-12-10", "2026-12-05")).toBe("2026-12-07");
    expect(parseWeekParam("n'importe quoi", "2026-12-05")).toBe("2026-12-07");
    expect(parseWeekParam("2026-02-31", "2026-12-05")).toBe("2026-12-07");
    expect(parseWeekParam(undefined, "2026-12-09")).toBe("2026-12-07");
  });
});

const EVENTS: WeekEventInput[] = [
  {
    id: "e2",
    title: "Formation sécurité et accès",
    startsAt: new Date("2026-12-08T13:00:00Z"), // 14:00 à Paris
    endsAt: new Date("2026-12-08T14:00:00Z"),
    location: "Salle Orion",
    mission: { id: "m1", title: "Configurer ton environnement" },
    onboardeeName: "Michel Durand",
  },
  {
    id: "e1",
    title: "Point d'équipe Produit",
    startsAt: new Date("2026-12-07T08:30:00Z"),
    endsAt: new Date("2026-12-07T09:00:00Z"),
    location: null,
    mission: null,
    onboardeeName: "Michel Durand",
  },
  {
    id: "late-sunday",
    title: "Hors semaine (lundi suivant à 0 h 30 à Paris)",
    startsAt: new Date("2026-12-13T23:30:00Z"),
    endsAt: new Date("2026-12-14T00:00:00Z"),
    location: null,
    mission: null,
    onboardeeName: "Michel Durand",
  },
];

describe("buildAgendaWeek", () => {
  const week = buildAgendaWeek(EVENTS, { weekStart: "2026-12-07", today: "2026-12-08" });

  it("donne les cinq jours ouvrés, le titre et les semaines voisines", () => {
    expect(week.title).toBe("Semaine du 7 au 11 décembre");
    expect(week.days.map((d) => d.label)).toEqual(["Lun. 7 déc.", "Mar. 8 déc.", "Mer. 9 déc.", "Jeu. 10 déc.", "Ven. 11 déc."]);
    expect(week.days.map((d) => d.isToday)).toEqual([false, true, false, false, false]);
    expect(week.previous).toBe("2026-11-30");
    expect(week.next).toBe("2026-12-14");
  });

  it("range chaque événement dans son jour, à l'heure de Paris, triés par heure", () => {
    expect(week.days[0].events.map((e) => e.id)).toEqual(["e1"]);
    expect(week.days[1].events[0]).toEqual({
      id: "e2",
      title: "Formation sécurité et accès",
      time: "14:00 – 15:00",
      location: "Salle Orion",
      mission: { label: "Configurer ton environnement", href: "/missions/m1" },
      onboardeeName: "Michel Durand",
    });
    expect(week.count).toBe(2);
  });

  it("n'affiche le samedi et le dimanche que s'ils ont un événement", () => {
    const weekend = buildAgendaWeek(
      [{ ...EVENTS[1], id: "sat", startsAt: new Date("2026-12-12T09:00:00Z"), endsAt: new Date("2026-12-12T10:00:00Z") }],
      { weekStart: "2026-12-07", today: "2026-12-08" },
    );
    expect(weekend.days.map((d) => d.label)).toContain("Sam. 12 déc.");
    expect(weekend.days.map((d) => d.label)).not.toContain("Dim. 13 déc.");
  });

  it("titre une semaine à cheval sur deux mois", () => {
    expect(buildAgendaWeek([], { weekStart: "2026-11-30", today: "2026-12-01" }).title).toBe("Semaine du 30 novembre au 4 décembre");
  });
});
