import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { DemoLoginHeader } from "./demo-header";

afterEach(cleanup);

describe("DemoLoginHeader (/demo/login)", () => {
  it("affiche le logo viboarding unifié, le choix de palette et le lien vers /connexion", () => {
    const { container } = render(<DemoLoginHeader />);

    expect(container.querySelector('img[src="/bado/bado-icon.svg"]')).not.toBeNull();
    expect(screen.getByText("viboarding").className).toContain("font-heading");
    expect(screen.getByRole("heading", { name: "Choisis un personnage" }).className).toContain("font-heading");
    expect(screen.getByRole("group", { name: "Palette de couleurs" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Connexion SSO/ })).toHaveAttribute("href", "/connexion");
  });
});
