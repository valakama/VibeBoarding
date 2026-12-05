import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

afterEach(() => {
  cleanup();
});

import { ArrivalHeader } from "./ArrivalHeader";
import { ComingSoon } from "./ComingSoon";
import { SidebarNav } from "./SidebarNav";

vi.mock("next/navigation", () => ({
  usePathname: () => "/accueil",
  useRouter: () => ({ refresh: vi.fn(), push: vi.fn() }),
}));

describe("Coquille de navigation (shell)", () => {
  it("affiche les 6 liens de navigation du rôle onboardee", () => {
    render(<SidebarNav role="onboardee" />);
    const nav = screen.getByRole("navigation", { name: "Navigation principale" });
    expect(nav).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Accueil" })).toHaveAttribute("href", "/accueil");
    expect(screen.getByRole("link", { name: "Mon parcours" })).toHaveAttribute("href", "/parcours");
    expect(screen.getByRole("link", { name: "Missions" })).toHaveAttribute("href", "/parcours#missions");
    expect(screen.getByRole("link", { name: "Organigramme" })).toHaveAttribute("href", "/organigramme");
    expect(screen.getByRole("link", { name: "Wiki interne" })).toHaveAttribute("href", "/wiki");
    expect(screen.getByRole("link", { name: "Agenda" })).toHaveAttribute("href", "/agenda");
  });

  it("affiche les 6 liens de navigation du rôle manager et le badge Manager", () => {
    render(<SidebarNav role="manager" />);
    expect(screen.getByText("Manager")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Tableau de bord" })).toHaveAttribute("href", "/manager");
    expect(screen.getByRole("link", { name: "Mes onboardés" })).toHaveAttribute("href", "/manager#onboardes");
    expect(screen.getByRole("link", { name: "Missions" })).toHaveAttribute("href", "/manager#retards");
    expect(screen.getByRole("link", { name: "Mon équipe" })).toHaveAttribute("href", "/manager/equipe");
  });

  it("affiche les 5 liens de navigation du rôle admin et le badge Admin", () => {
    render(<SidebarNav role="admin" />);
    expect(screen.getByText("Admin")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Vue globale" })).toHaveAttribute("href", "/admin");
    expect(screen.getByRole("link", { name: "Configuration" })).toHaveAttribute("href", "/admin/configuration");
    expect(screen.getByRole("link", { name: "Sources connectées" })).toHaveAttribute(
      "href",
      "/admin/configuration#sources",
    );
    expect(screen.getByRole("link", { name: "Organigramme" })).toHaveAttribute("href", "/admin/organigramme");
    expect(screen.getByRole("link", { name: "Comptes" })).toHaveAttribute("href", "/admin/comptes");
  });

  it("ArrivalHeader met en avant l'étape courante", () => {
    render(<ArrivalHeader currentStep="profil" />);
    const steps = screen.getByRole("list", { name: "Étapes" });
    expect(steps).toBeInTheDocument();
    expect(screen.getByText("Ton profil").closest("li")).toHaveAttribute("aria-current", "step");
    expect(screen.getByText("Besoin d'aide ?")).toBeInTheDocument();
  });

  it("ComingSoon affiche le titre de la page et 'Bientôt ici'", () => {
    render(<ComingSoon title="Wiki interne" />);
    expect(screen.getByRole("heading", { level: 1, name: "Wiki interne" })).toBeInTheDocument();
    expect(screen.getByText(/Bientôt ici/i)).toBeInTheDocument();
  });

  it("UserMenu applique la palette #7 sur <html> et le cookie vb-palette", async () => {
    const { UserMenu } = await import("./UserMenu");
    const { fireEvent } = await import("@testing-library/react");
    render(
      <UserMenu
        user={{
          id: "u1",
          name: "Michel Durand",
          email: "michel.durand@nebula.example",
          role: "onboardee",
          teamId: null,
          personId: null,
        }}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: /Michel Durand/i }));
    fireEvent.click(await screen.findByRole("menuitemradio", { name: "Lilas et aubergine" }));
    expect(document.documentElement.getAttribute("data-palette")).toBe("lilas");
    expect(document.cookie).toContain("vb-palette=lilas");
  });
});
