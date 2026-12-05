import { describe, expect, it } from "vitest";

import { badgeLabel, bellLabel, timeAgo } from "./notifications";

const NOW = new Date("2026-12-05T14:00:00Z");

function minutesAgo(minutes: number): Date {
  return new Date(NOW.getTime() - minutes * 60_000);
}

describe("timeAgo", () => {
  it("dit « à l'instant » pour moins d'une minute", () => {
    expect(timeAgo(minutesAgo(0.5), NOW)).toBe("à l'instant");
  });

  it("compte en minutes, puis en heures", () => {
    expect(timeAgo(minutesAgo(5), NOW)).toBe("il y a 5 min");
    expect(timeAgo(minutesAgo(120), NOW)).toBe("il y a 2 h");
    expect(timeAgo(minutesAgo(23 * 60 + 59), NOW)).toBe("il y a 23 h");
  });

  it("dit « hier », puis compte en jours jusqu'à une semaine", () => {
    expect(timeAgo(minutesAgo(26 * 60), NOW)).toBe("hier");
    expect(timeAgo(minutesAgo(3 * 24 * 60), NOW)).toBe("il y a 3 j");
  });

  it("affiche la date au-delà d'une semaine", () => {
    expect(timeAgo(new Date("2026-11-12T10:00:00Z"), NOW)).toBe("12 nov.");
  });

  it("ne part pas dans le futur si les horloges diffèrent", () => {
    expect(timeAgo(new Date(NOW.getTime() + 30_000), NOW)).toBe("à l'instant");
  });
});

describe("badgeLabel", () => {
  it("n'affiche rien sans notification non lue", () => {
    expect(badgeLabel(0)).toBeNull();
  });

  it("affiche le nombre, plafonné à 9+", () => {
    expect(badgeLabel(3)).toBe("3");
    expect(badgeLabel(12)).toBe("9+");
  });
});

describe("bellLabel", () => {
  it("annonce le nombre de non lues aux lecteurs d'écran", () => {
    expect(bellLabel(0)).toBe("Notifications");
    expect(bellLabel(1)).toBe("Notifications, 1 non lue");
    expect(bellLabel(3)).toBe("Notifications, 3 non lues");
  });
});
