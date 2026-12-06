import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { SsoButtonsView } from "./sso-buttons-view";

afterEach(cleanup);

describe("SsoButtonsView : chaque bouton fait ce qu'il annonce", () => {
  it("Google configuré : « Continuer avec Google » est actif", () => {
    render(<SsoButtonsView googleEnabled demoMode={false} />);

    expect(screen.getByRole("button", { name: "Continuer avec Google" })).toBeEnabled();
  });

  it("Google non configuré : le bouton est désactivé", () => {
    render(<SsoButtonsView googleEnabled={false} demoMode={false} />);

    expect(screen.getByRole("button", { name: "Continuer avec Google" })).toBeDisabled();
  });

  it("Microsoft et Autre SSO restent désactivés, même en mode démo", () => {
    render(<SsoButtonsView googleEnabled demoMode />);

    expect(screen.getByRole("button", { name: "Continuer avec Microsoft" })).toBeDisabled();
    expect(screen.getByRole("button", { name: /Autre SSO/ })).toBeDisabled();
  });

  it("mode démo : un bouton dédié ouvre le sélecteur de personnages", () => {
    render(<SsoButtonsView googleEnabled demoMode />);

    expect(screen.getByRole("link", { name: /Mode démo/ })).toHaveAttribute("href", "/demo/login");
  });

  it("hors mode démo : pas de bouton démo", () => {
    render(<SsoButtonsView googleEnabled demoMode={false} />);

    expect(screen.queryByRole("link", { name: /Mode démo/ })).toBeNull();
  });
});
