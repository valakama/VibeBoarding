import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { ProgressBar } from "./progress-bar";

afterEach(cleanup);

describe("ProgressBar", () => {
  it("expose l'avancement aux lecteurs d'écran", () => {
    render(<ProgressBar value={58} label="Avancement du parcours" />);
    const bar = screen.getByRole("progressbar", { name: "Avancement du parcours" });
    expect(bar).toHaveAttribute("aria-valuenow", "58");
    expect(bar).toHaveAttribute("aria-valuemax", "100");
  });

  it("borne la valeur entre 0 et 100", () => {
    render(<ProgressBar value={140} label="Trop" />);
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "100");
  });

  it("arrondit la valeur affichée", () => {
    render(<ProgressBar value={33.4} label="Arrondi" showValue />);
    expect(screen.getByText("33 %")).toBeInTheDocument();
  });
});
