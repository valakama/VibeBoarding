import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { STATUS_LABELS, StatusPill } from "./status-pill";

afterEach(cleanup);

describe("StatusPill", () => {
  it.each([
    ["done", "Terminée"],
    ["progress", "En cours"],
    ["late", "En retard"],
    ["todo", "À venir"],
    ["pending", "À valider"],
    ["returned", "À reprendre"],
  ] as const)("affiche le libellé du statut %s", (status, label) => {
    expect(STATUS_LABELS[status]).toBe(label);
    render(<StatusPill status={status} />);
    expect(screen.getByText(label)).toHaveAttribute("data-status", status);
  });

  it("accepte un libellé personnalisé, par exemple un compteur", () => {
    render(<StatusPill status="late">3 en retard</StatusPill>);
    expect(screen.getByText("3 en retard")).toHaveAttribute("data-status", "late");
  });
});
