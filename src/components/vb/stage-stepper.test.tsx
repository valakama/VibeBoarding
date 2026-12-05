import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { StageStepper } from "./stage-stepper";

afterEach(cleanup);

const STAGES = [
  { period: "Avant l'arrivée", title: "Préparer ton arrivée", state: "done" },
  { period: "Semaine 1", title: "Découvrir Nébula", state: "current", detail: "En cours · 2 missions sur 4" },
  { period: "Semaines 2 à 3", title: "Première contribution", state: "upcoming" },
] as const;

describe("StageStepper", () => {
  it("liste les étapes dans l'ordre", () => {
    render(<StageStepper stages={[...STAGES]} />);
    const items = within(screen.getByRole("list", { name: "Étapes du parcours" })).getAllByRole("listitem");
    expect(items.map((item) => item.textContent)).toEqual([
      expect.stringContaining("Préparer ton arrivée"),
      expect.stringContaining("Découvrir Nébula"),
      expect.stringContaining("Première contribution"),
    ]);
  });

  it("marque l'étape en cours avec aria-current", () => {
    render(<StageStepper stages={[...STAGES]} />);
    const current = screen.getByText("Découvrir Nébula").closest("li");
    expect(current).toHaveAttribute("aria-current", "step");
    expect(current).toHaveTextContent("En cours · 2 missions sur 4");
  });

  it("affiche un libellé par défaut selon l'état", () => {
    render(<StageStepper stages={[...STAGES]} />);
    expect(screen.getByText("Préparer ton arrivée").closest("li")).toHaveTextContent("Terminé");
    expect(screen.getByText("Première contribution").closest("li")).toHaveTextContent("À venir");
  });
});
