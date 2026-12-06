import { expect, test } from "@playwright/test";

import { loginAs, PERSONAS } from "./helpers/login";

const ONBOARDEE_NAV = [
  { label: "Accueil", href: "/accueil" },
  { label: "Mon parcours", href: "/parcours" },
  { label: "Missions", href: "/parcours#missions" },
  { label: "Organigramme", href: "/organigramme" },
  { label: "Wiki interne", href: "/wiki" },
  { label: "Agenda", href: "/agenda" },
];

const MANAGER_NAV = [
  { label: "Tableau de bord", href: "/manager" },
  { label: "Mes onboardés", href: "/manager#onboardes" },
  { label: "Missions en retard", href: "/manager#retards" },
  { label: "Mon équipe", href: "/manager/equipe" },
  { label: "Organigramme", href: "/organigramme" },
  { label: "Agenda", href: "/agenda" },
];

const ADMIN_NAV = [
  { label: "Vue globale", href: "/admin" },
  { label: "Configuration", href: "/admin/configuration" },
  { label: "Sources connectées", href: "/admin/configuration#sources" },
  { label: "Organigramme", href: "/admin/organigramme" },
  { label: "Comptes", href: "/admin/comptes" },
];

test.describe("Navigation par rôle", () => {
  test("Onboardé : chaque entrée de navigation répond 200 avec un titre visible", async ({
    page,
  }) => {
    await loginAs(page, PERSONAS.onboardee);
    for (const item of ONBOARDEE_NAV) {
      const res = await page.goto(item.href);
      if (!item.href.includes("#")) {
        expect(res?.status()).toBe(200);
      }
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      await expect(
        page.getByRole("navigation", { name: "Navigation principale" }).getByRole("link", {
          name: item.label,
          exact: true,
        }),
      ).toBeVisible();
    }
  });

  test("Manager : chaque entrée de navigation répond 200 avec un titre visible", async ({
    page,
  }) => {
    await loginAs(page, PERSONAS.manager);
    for (const item of MANAGER_NAV) {
      const res = await page.goto(item.href);
      if (!item.href.includes("#")) {
        expect(res?.status()).toBe(200);
      }
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      await expect(
        page.getByRole("navigation", { name: "Navigation principale" }).getByRole("link", {
          name: item.label,
          exact: true,
        }),
      ).toBeVisible();
    }
  });

  test("Admin : chaque entrée de navigation répond 200 avec un titre visible", async ({
    page,
  }) => {
    await loginAs(page, PERSONAS.admin);
    for (const item of ADMIN_NAV) {
      const res = await page.goto(item.href);
      if (!item.href.includes("#")) {
        expect(res?.status()).toBe(200);
      }
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      await expect(
        page.getByRole("navigation", { name: "Navigation principale" }).getByRole("link", {
          name: item.label,
          exact: true,
        }),
      ).toBeVisible();
    }
  });

  test("Parcours d'arrivée : /profil et /en-attente affichent l'en-tête à étapes sans barre latérale", async ({
    page,
  }) => {
    await loginAs(page, PERSONAS.onboardee);
    for (const path of ["/profil", "/en-attente"]) {
      const res = await page.goto(path);
      expect(res?.status()).toBe(200);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      await expect(page.getByRole("list", { name: "Étapes" })).toBeVisible();
      await expect(
        page.getByRole("navigation", { name: "Navigation principale" }),
      ).toHaveCount(0);
    }
  });

  test("Menu mobile (< 768 px) : ouvre le tiroir de navigation et permet de naviguer", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await loginAs(page, PERSONAS.onboardee);
    const res = await page.goto("/accueil");
    expect(res?.status()).toBe(200);

    const menuButton = page.getByRole("button", { name: "Ouvrir le menu" });
    await expect(menuButton).toBeVisible();
    await menuButton.click();

    const navLink = page
      .getByRole("dialog")
      .getByRole("link", { name: "Wiki interne", exact: true });
    await expect(navLink).toBeVisible();
    await navLink.click();

    await expect(page).toHaveURL(/\/wiki/);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });

  test("Menu utilisateur : le choix de palette écrit le cookie vb-palette", async ({
    page,
    context,
  }) => {
    await loginAs(page, PERSONAS.onboardee);
    await page.goto("/accueil");

    await page.getByRole("button", { name: /Michel Durand/i }).click();
    await page.getByRole("menuitemradio", { name: "Lilas et aubergine" }).click();

    await expect(page.locator("html")).toHaveAttribute("data-palette", "lilas");
    const cookies = await context.cookies();
    const paletteCookie = cookies.find((c) => c.name === "vb-palette");
    expect(paletteCookie?.value).toBe("lilas");
  });

  test("Menu fixe (1280×800) et sous-entrée Missions vers /parcours#missions", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await loginAs(page, PERSONAS.onboardee);
    await page.goto("/accueil");

    const profileButton = page.getByRole("button", { name: /Michel Durand/i });
    await expect(profileButton).toBeInViewport();

    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await expect(profileButton).toBeInViewport();

    const nav = page.getByRole("navigation", { name: "Navigation principale" });
    await nav.getByRole("link", { name: "Missions" }).click();

    await expect(page).toHaveURL(/\/parcours#missions/);
    await expect(nav.getByRole("link", { name: "Mon parcours" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    await expect(nav.getByRole("link", { name: "Missions" })).not.toHaveAttribute(
      "aria-current",
      "page",
    );
  });
});
