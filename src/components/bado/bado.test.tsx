import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { Bado, BADO_STATES } from "./bado";

afterEach(cleanup);

describe("Bado", () => {
  it("connaît les sept états de la mascotte", () => {
    expect(BADO_STATES).toEqual(["accueil", "pointe", "bravo", "encouragement", "reflexion", "repos", "lost"]);
  });

  it("affiche le dessin fixe de l'état demandé", () => {
    render(<Bado state="lost" alt="Bado perdu" />);
    const image = screen.getByRole("img", { name: "Bado perdu" });
    expect(image).toHaveAttribute("src", "/bado/bado-lost.svg");
    expect(image).toHaveAttribute("data-state", "lost");
  });

  it("affiche la version animée sur demande, à la taille voulue", () => {
    render(<Bado state="bravo" animated size={64} alt="Bravo" />);
    const image = screen.getByRole("img", { name: "Bravo" });
    expect(image).toHaveAttribute("src", "/bado/animated/bado-bravo.svg");
    expect(image).toHaveAttribute("width", "64");
  });

  it("se charge en différé par défaut", () => {
    render(<Bado state="repos" alt="Bado" />);
    expect(screen.getByRole("img", { name: "Bado" })).toHaveAttribute("loading", "lazy");
  });

  it("se charge immédiatement quand il est l'image principale du haut de page", () => {
    render(<Bado state="accueil" loading="eager" alt="Bado" />);
    expect(screen.getByRole("img", { name: "Bado" })).toHaveAttribute("loading", "eager");
  });

  it("est décoratif par défaut", () => {
    const { container } = render(<Bado state="repos" />);
    expect(container.querySelector("img")).toHaveAttribute("alt", "");
  });
});
