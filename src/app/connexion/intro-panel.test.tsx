import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { IntroPanel } from "./intro-panel";

afterEach(cleanup);

describe("IntroPanel (/connexion)", () => {
  it("affiche le logo unifié viboarding (icône Bado + police de titre) et le slogan en palette", () => {
    const { container } = render(<IntroPanel />);
    const section = screen.getByRole("region", { name: "Présentation" });

    expect(container.querySelector('img[src="/bado/bado-icon.svg"]')).not.toBeNull();
    const wordmark = screen.getByText("viboarding");
    expect(wordmark.className).toContain("font-heading");
    expect(section.className).toContain("bg-tint");
    expect(screen.getByText("sans te perdre.").className).toContain("text-tint-accent");
  });
});
