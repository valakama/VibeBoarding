import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { BrandLogo } from "./BrandLogo";

afterEach(cleanup);

describe("BrandLogo", () => {
  it("affiche l'icône Bado et « viboarding » en minuscules avec la police de titre", () => {
    const { container } = render(<BrandLogo />);
    const wordmark = screen.getByText("viboarding");
    const icon = container.querySelector('img[src="/bado/bado-icon.svg"]');

    expect(wordmark).toBeInTheDocument();
    expect(wordmark.className).toContain("font-heading");
    expect(icon).not.toBeNull();
    expect(icon).toHaveAttribute("alt", "");
  });

  it("adapte la taille via size et permet de surcharger la classe", () => {
    const { container, rerender } = render(<BrandLogo size="lg" />);
    expect(screen.getByText("viboarding").className).toContain("text-[20px]");
    expect(container.querySelector("img")?.getAttribute("width")).toBe("36");

    rerender(<BrandLogo size="sm" className="text-primary" />);
    const smWordmark = screen.getByText("viboarding");
    expect(smWordmark.className).toContain("text-sm");
    expect(smWordmark.parentElement?.className).toContain("text-primary");
    expect(container.querySelector("img")?.getAttribute("width")).toBe("22");
  });
});
