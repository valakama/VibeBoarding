import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { AgendaCardView } from "./AgendaCardView";
import { buildAgendaItems } from "./model";

afterEach(cleanup);

describe("AgendaCardView", () => {
  it("affiche les événements Google Calendar, la mission liée et le lien d'ouverture", () => {
    const items = buildAgendaItems([
      {
        id: "e1",
        title: "Point d'équipe Produit",
        startsAt: new Date("2026-12-07T08:30:00Z"),
        endsAt: new Date("2026-12-07T09:00:00Z"),
        location: "Google Meet",
        mission: null,
      },
      {
        id: "e2",
        title: "Formation sécurité et accès",
        startsAt: new Date("2026-12-08T13:00:00Z"),
        endsAt: new Date("2026-12-08T14:00:00Z"),
        location: "Salle Orion",
        mission: { id: "m1", title: "Configurer ton environnement de développement" },
      },
    ]);

    render(<AgendaCardView items={items} />);

    expect(screen.getByText("Google Calendar")).toBeInTheDocument();
    expect(screen.getByText("LUN.")).toBeInTheDocument();
    expect(screen.getByText("7")).toBeInTheDocument();
    expect(screen.getByText("Point d'équipe Produit")).toBeInTheDocument();
    expect(screen.getByText("09:30 – 10:00 · Google Meet")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Mission : Configurer ton environnement de développement" }),
    ).toHaveAttribute("href", "/missions/m1");
    expect(screen.getByRole("link", { name: "Ouvrir dans Google Calendar" })).toHaveAttribute(
      "href",
      "/agenda",
    );
  });

  it("affiche un état vide lisible sans événement", () => {
    render(<AgendaCardView items={[]} />);
    expect(screen.getByText("Aucun rendez-vous prévu pour le moment.")).toBeInTheDocument();
  });
});
