import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { CurrentUser, Role } from "@/lib/auth/session";

import { ArrivalHeader, type ArrivalStep } from "./ArrivalHeader";
import { ComingSoon } from "./ComingSoon";
import { isItemActive, NAV_BY_ROLE } from "./nav-config";
import { SidebarNav } from "./SidebarNav";
import { UserMenu } from "./UserMenu";

const navigation = vi.hoisted(() => ({ pathname: "/accueil", refresh: () => {} }));

vi.mock("next/navigation", () => ({
  usePathname: () => navigation.pathname,
  useRouter: () => ({ refresh: navigation.refresh, push: () => {} }),
}));

const MICHEL: CurrentUser = {
  id: "u1",
  name: "Michel Durand",
  email: "michel.durand@nebula.example",
  role: "onboardee",
  teamId: null,
  personId: null,
};

beforeEach(() => {
  navigation.pathname = "/accueil";
  document.documentElement.removeAttribute("data-palette");
});

afterEach(() => {
  cleanup();
});

function navLinks() {
  return within(screen.getByRole("navigation", { name: "Navigation principale" })).getAllByRole("link");
}

describe("SidebarNav", () => {
  it.each<Role>(["onboardee", "manager", "admin"])("affiche exactement la navigation du rôle %s", (role) => {
    render(<SidebarNav role={role} />);

    const rendered = navLinks().map((link) => ({
      label: link.textContent,
      href: link.getAttribute("href"),
    }));
    const expected = NAV_BY_ROLE[role].flatMap((item) => [
      { label: item.label, href: item.href },
      ...(item.children ?? []).map((child) => ({ label: child.label, href: child.href })),
    ]);
    expect(rendered).toEqual(expected);
  });

  it("rattache chaque entrée ancre à sa page parente dans NAV_BY_ROLE", () => {
    const parcours = NAV_BY_ROLE.onboardee.find((i) => i.href === "/parcours");
    expect(parcours?.children?.map((c) => [c.label, c.href])).toEqual([
      ["Missions", "/parcours#missions"],
    ]);

    const managerDashboard = NAV_BY_ROLE.manager.find((i) => i.href === "/manager");
    expect(managerDashboard?.children?.map((c) => [c.label, c.href])).toEqual([
      ["Mes onboardés", "/manager#onboardes"],
      ["Missions en retard", "/manager#retards"],
    ]);

    const adminConfig = NAV_BY_ROLE.admin.find((i) => i.href === "/admin/configuration");
    expect(adminConfig?.children?.map((c) => [c.label, c.href])).toEqual([
      ["Sources connectées", "/admin/configuration#sources"],
    ]);
  });

  it("isItemActive retourne toujours false pour une sous-entrée ancre", () => {
    expect(isItemActive("/parcours", { href: "/parcours#missions" })).toBe(false);
    expect(isItemActive("/manager", { href: "/manager#onboardes" })).toBe(false);
    expect(isItemActive("/manager", { href: "/manager#retards" })).toBe(false);
    expect(isItemActive("/admin/configuration", { href: "/admin/configuration#sources" })).toBe(false);
    expect(isItemActive("/parcours", { href: "/parcours" })).toBe(true);
  });

  it.each<[Role, string, string[]]>([
    ["onboardee", "Mon parcours", ["Missions"]],
    ["manager", "Tableau de bord", ["Mes onboardés", "Missions en retard"]],
    ["admin", "Configuration", ["Sources connectées"]],
  ])("rôle %s : rend les sous-entrées dans une sous-liste de « %s »", (role, parentLabel, childLabels) => {
    render(<SidebarNav role={role} />);

    const nav = screen.getByRole("navigation", { name: "Navigation principale" });
    const parentLink = within(nav).getByRole("link", { name: parentLabel });
    const parentLi = parentLink.closest("li");
    expect(parentLi).not.toBeNull();

    const subList = within(parentLi as HTMLElement).getByRole("list");
    const subLinks = within(subList).getAllByRole("link");
    expect(subLinks.map((l) => l.textContent)).toEqual(childLabels);
  });

  it.each([
    ["manager", "Manager"],
    ["admin", "Admin"],
  ] as const)("affiche le badge du rôle %s", (role, badge) => {
    render(<SidebarNav role={role} />);
    expect(screen.getByText(badge)).toBeInTheDocument();
  });

  it.each<[Role, string, string]>([
    ["onboardee", "/accueil", "Accueil"],
    ["onboardee", "/parcours", "Mon parcours"],
    ["onboardee", "/parcours/etape", "Mon parcours"],
    ["manager", "/manager", "Tableau de bord"],
    ["manager", "/manager/equipe", "Mon équipe"],
    ["admin", "/admin/configuration", "Configuration"],
  ])("rôle %s sur %s : seul « %s » est actif", (role, pathname, activeLabel) => {
    navigation.pathname = pathname;
    render(<SidebarNav role={role} />);

    const active = navLinks().filter((link) => link.getAttribute("aria-current") === "page");
    expect(active.map((link) => link.textContent)).toEqual([activeLabel]);
  });
});

describe("ArrivalHeader", () => {
  function stepState(label: string) {
    const item = within(screen.getByRole("list", { name: "Étapes" })).getByText(label).closest("li");
    if (item?.getAttribute("aria-current") === "step") return "current";
    return item?.getAttribute("data-state");
  }

  it.each<[ArrivalStep, string[]]>([
    ["connexion", ["current", "upcoming", "upcoming"]],
    ["profil", ["done", "current", "upcoming"]],
    ["parcours", ["done", "done", "current"]],
  ])("étape courante %s : états des 3 étapes", (currentStep, expected) => {
    render(<ArrivalHeader currentStep={currentStep} />);
    expect(["Connexion", "Ton profil", "Ton parcours"].map(stepState)).toEqual(expected);
  });

  it("propose « Besoin d'aide ? »", () => {
    render(<ArrivalHeader currentStep="profil" />);
    expect(screen.getByRole("link", { name: "Besoin d'aide ?" })).toBeInTheDocument();
  });
});

describe("ComingSoon", () => {
  it("affiche le titre de la page et « Bientôt ici »", () => {
    render(<ComingSoon title="Wiki interne" description="Les tutoriels de l'équipe" />);
    expect(screen.getByRole("heading", { level: 1, name: "Wiki interne" })).toBeInTheDocument();
    expect(screen.getByText("Les tutoriels de l'équipe")).toBeInTheDocument();
    expect(screen.getByText("Bientôt ici")).toBeInTheDocument();
  });
});

describe("UserMenu", () => {
  function openMenu() {
    fireEvent.click(screen.getByRole("button", { name: /Michel Durand/ }));
  }

  it("montre l'avatar, le nom et le rôle", () => {
    render(<UserMenu user={MICHEL} />);
    const trigger = screen.getByRole("button", { name: /Michel Durand/ });
    expect(within(trigger).getByRole("img", { name: "Michel Durand" })).toHaveAttribute(
      "src",
      "/avatars/michel-durand.jpg",
    );
    expect(within(trigger).getByText("Onboardé · Nébula")).toBeInTheDocument();
  });

  it("applique la palette choisie sur <html>, écrit le cookie vb-palette et rafraîchit", async () => {
    const refresh = vi.fn();
    navigation.refresh = refresh;
    render(<UserMenu user={MICHEL} />);

    openMenu();
    fireEvent.click(await screen.findByRole("menuitemradio", { name: "Lilas et aubergine" }));

    expect(document.documentElement.getAttribute("data-palette")).toBe("lilas");
    expect(document.cookie).toContain("vb-palette=lilas");
    expect(refresh).toHaveBeenCalled();
  });

  it("coche la palette posée sur <html>, y compris quand elle change ailleurs", async () => {
    document.documentElement.setAttribute("data-palette", "pierre");
    render(<UserMenu user={MICHEL} />);

    openMenu();
    expect(await screen.findByRole("menuitemradio", { name: "Pierre et signal" })).toHaveAttribute(
      "aria-checked",
      "true",
    );

    await act(async () => {
      document.documentElement.setAttribute("data-palette", "corail");
    });
    expect(screen.getByRole("menuitemradio", { name: "Corail et prune" })).toHaveAttribute("aria-checked", "true");
  });

  it("« Se déconnecter » envoie un POST vers /deconnexion", async () => {
    const submitted: HTMLFormElement[] = [];
    vi.spyOn(HTMLFormElement.prototype, "requestSubmit").mockImplementation(function (this: HTMLFormElement) {
      submitted.push(this);
    });
    render(<UserMenu user={MICHEL} />);

    openMenu();
    fireEvent.click(await screen.findByRole("menuitem", { name: "Se déconnecter" }));

    expect(submitted).toHaveLength(1);
    expect(submitted[0].method).toBe("post");
    expect(submitted[0].getAttribute("action")).toBe("/deconnexion");
  });
});

// Même règle que src/components/vb/no-hardcoded-colors.test.ts (#7) : la palette doit tout recolorer.
describe("coquille sans couleur en dur", () => {
  const DIR = join(process.cwd(), "src/components/shell");
  const HARDCODED_COLOR = /#[0-9a-f]{3,8}\b|\b(?:rgba?|hsla?|oklch|oklab)\(|\[(?:#|color:|var\()/i;
  const PALETTE_UTILITY =
    /\b(?:bg|text|border|ring|fill|stroke)-(?:white|black|zinc|gray|slate|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)(?:-\d+)?\b/;
  const sources = readdirSync(DIR).filter((file) => /\.tsx?$/.test(file) && !/\.test\.tsx?$/.test(file));

  it.each(sources)("%s n'utilise aucune couleur en dur", (file) => {
    const code = readFileSync(join(DIR, file), "utf8");
    expect(code).not.toMatch(HARDCODED_COLOR);
    expect(code).not.toMatch(PALETTE_UTILITY);
  });
});
