import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { CurrentUser } from "@/lib/auth/session";

import { ArrivalHeader } from "./ArrivalHeader";
import { UserMenu } from "./UserMenu";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh: () => {}, push: () => {} }),
}));

const PAUL: CurrentUser = {
  id: "u-paul",
  name: "Paul Lefèvre",
  email: "paul.lefevre@nebula.example",
  role: "onboardee",
  teamId: null,
  personId: null,
};

afterEach(() => {
  cleanup();
});

function header() {
  return screen.getByRole("banner");
}

describe("ArrivalHeader avec un utilisateur", () => {
  it("affiche le menu profil, qui propose « Se déconnecter »", async () => {
    render(<ArrivalHeader currentStep="parcours" user={PAUL} />);

    fireEvent.click(within(header()).getByRole("button", { name: /Paul/ }));

    expect(await screen.findByRole("menuitem", { name: "Se déconnecter" })).toBeInTheDocument();
  });

  it("garde le logo, les étapes et « Besoin d'aide ? »", () => {
    render(<ArrivalHeader currentStep="profil" user={PAUL} />);

    expect(within(header()).getByRole("list", { name: "Étapes" })).toBeInTheDocument();
    expect(within(header()).getByRole("link", { name: "Besoin d'aide ?" })).toBeInTheDocument();
  });
});

describe("ArrivalHeader sans utilisateur", () => {
  it("n'affiche pas de menu profil", () => {
    render(<ArrivalHeader currentStep="connexion" />);

    expect(within(header()).queryByRole("button")).not.toBeInTheDocument();
  });
});

describe("UserMenu compact", () => {
  it("affiche l'avatar et le prénom, sans le rôle", () => {
    render(<UserMenu user={PAUL} variant="compact" />);

    const trigger = screen.getByRole("button", { name: /Paul/ });
    // Photo (#120) ou initiales : l'avatar porte toujours le nom complet.
    expect(within(trigger).getByRole("img", { name: "Paul Lefèvre" })).toBeInTheDocument();
    expect(within(trigger).getByText("Paul")).toBeInTheDocument();
    expect(within(trigger).queryByText("Onboardé · Nébula")).not.toBeInTheDocument();
  });

  it("ouvre le même menu : palette de couleurs et déconnexion en POST", async () => {
    const submitted: HTMLFormElement[] = [];
    vi.spyOn(HTMLFormElement.prototype, "requestSubmit").mockImplementation(function (this: HTMLFormElement) {
      submitted.push(this);
    });
    render(<UserMenu user={PAUL} variant="compact" />);

    fireEvent.click(screen.getByRole("button", { name: /Paul/ }));
    expect(await screen.findByText("Palette de couleurs")).toBeInTheDocument();
    expect(screen.getByRole("menu")).toHaveAttribute("data-side", "bottom");
    expect(screen.getAllByRole("menuitemradio").length).toBeGreaterThan(0);
    fireEvent.click(screen.getByRole("menuitem", { name: "Se déconnecter" }));

    expect(submitted).toHaveLength(1);
    expect(submitted[0].method).toBe("post");
    expect(submitted[0].getAttribute("action")).toBe("/deconnexion");
  });
});
