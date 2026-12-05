import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { BravoHero } from "./BravoHero";
import { FALLBACK_TIPS } from "./completion";
import { Confetti } from "./Confetti";
import { FinalTipsList } from "./FinalTipsList";
import { RedirectToBravo } from "./RedirectToBravo";

const confetti = vi.hoisted(() => vi.fn());
vi.mock("canvas-confetti", () => ({ default: confetti }));

const router = vi.hoisted(() => ({ replace: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => router }));

afterEach(cleanup);

describe("BravoHero", () => {
  it("félicite l'onboardé avec Bado, son récap et un lien vers son parcours", () => {
    render(
      <BravoHero
        firstName="Thomas"
        recap={[
          { value: "14", label: "missions terminées" },
          { value: "32", label: "jours de parcours" },
        ]}
      />,
    );
    expect(screen.getByRole("heading", { level: 1, name: "Tu es prêt !" })).toBeInTheDocument();
    expect(screen.getByText(/Bravo Thomas/)).toBeInTheDocument();
    expect(document.querySelector('[data-state="bravo"]')).not.toBeNull();
    const recap = screen.getByRole("list", { name: "Ton parcours en chiffres" });
    expect(within(recap).getByText("14").nextSibling).toHaveTextContent("missions terminées");
    expect(within(recap).getByText("32").nextSibling).toHaveTextContent("jours de parcours");
    expect(screen.getByRole("link", { name: "Revoir mon parcours" })).toHaveAttribute("href", "/parcours");
  });
});

describe("FinalTipsList", () => {
  it("affiche les trois conseils pour la suite", () => {
    render(<FinalTipsList tips={FALLBACK_TIPS} />);
    const items = within(screen.getByRole("list", { name: "Conseils pour la suite" })).getAllByRole("listitem");
    expect(items).toHaveLength(3);
    expect(items[0]).toHaveTextContent(FALLBACK_TIPS[0].title);
    expect(items[0]).toHaveTextContent(FALLBACK_TIPS[0].body);
  });
});

describe("Confetti", () => {
  it("lance les confettis à l'affichage", () => {
    vi.stubGlobal("matchMedia", () => ({ matches: false }));
    render(<Confetti />);
    expect(confetti).toHaveBeenCalled();
  });

  it("respecte la préférence « réduire les animations »", () => {
    confetti.mockClear();
    vi.stubGlobal("matchMedia", () => ({ matches: true }));
    render(<Confetti />);
    expect(confetti).not.toHaveBeenCalled();
  });
});

describe("RedirectToBravo", () => {
  it("emmène vers /bravo sans garder l'accueil dans l'historique", () => {
    render(<RedirectToBravo />);
    expect(router.replace).toHaveBeenCalledWith("/bravo");
  });
});
