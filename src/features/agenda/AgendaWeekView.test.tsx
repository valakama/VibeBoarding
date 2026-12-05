import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { AgendaWeekView } from "./AgendaWeekView";
import { buildAgendaWeek } from "./week";

afterEach(cleanup);

const EVENT = {
  id: "e1",
  title: "Formation sécurité et accès",
  startsAt: new Date("2026-12-08T13:00:00Z"),
  endsAt: new Date("2026-12-08T14:00:00Z"),
  location: "Salle Orion",
  mission: { id: "m1", title: "Configurer ton environnement" },
  onboardeeName: null,
};

describe("AgendaWeekView", () => {
  it("affiche les jours, les événements et la mission liée", () => {
    render(<AgendaWeekView week={buildAgendaWeek([EVENT], { weekStart: "2026-12-07", today: "2026-12-08" })} />);

    expect(screen.getByRole("heading", { name: "Semaine du 7 au 11 décembre" })).toBeInTheDocument();
    const tuesday = screen.getByRole("region", { name: "Mar. 8 déc." });
    expect(tuesday).toHaveTextContent("Aujourd'hui");
    expect(tuesday).toHaveTextContent("Formation sécurité et accès");
    expect(tuesday).toHaveTextContent("14:00 – 15:00 · Salle Orion");
    expect(within(tuesday).getByRole("link", { name: "Mission : Configurer ton environnement" })).toHaveAttribute("href", "/missions/m1");
    expect(screen.getByRole("region", { name: "Lun. 7 déc." })).toHaveTextContent("Rien de prévu");

    expect(screen.getByRole("link", { name: "Semaine précédente" })).toHaveAttribute("href", "/agenda?semaine=2026-11-30");
    expect(screen.getByRole("link", { name: "Semaine suivante" })).toHaveAttribute("href", "/agenda?semaine=2026-12-14");
  });

  it("nomme l'onboardé dans la vue manager", () => {
    render(
      <AgendaWeekView
        week={buildAgendaWeek([{ ...EVENT, onboardeeName: "Michel Durand" }], { weekStart: "2026-12-07", today: "2026-12-08" })}
      />,
    );
    expect(screen.getByRole("region", { name: "Mar. 8 déc." })).toHaveTextContent("Michel Durand");
  });

  it("annonce une semaine sans rendez-vous", () => {
    render(<AgendaWeekView week={buildAgendaWeek([], { weekStart: "2026-11-30", today: "2026-12-01" })} />);
    expect(screen.getByText("Aucun rendez-vous cette semaine.")).toBeInTheDocument();
  });
});
