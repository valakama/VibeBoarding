import type { Role } from "@/lib/auth/session";

export type NavIconName =
  | "home"
  | "journey"
  | "missions"
  | "org"
  | "wiki"
  | "agenda"
  | "users"
  | "chart"
  | "plug";

export type NavSubItem = {
  label: string;
  href: string;
  icon: NavIconName;
};

export type NavItem = {
  label: string;
  href: string;
  icon: NavIconName;
  /** Actif seulement sur ce chemin exact (accueil du rôle), pas sur ses sous-pages. */
  exact?: boolean;
  /** Sous-entrées menant à une section (ancre) de cette page. */
  children?: NavSubItem[];
};

export function isItemActive(pathname: string, { href, exact }: Pick<NavItem, "href" | "exact">): boolean {
  if (href.includes("#")) return false;
  if (exact) return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

export const NAV_BY_ROLE: Record<Role, NavItem[]> = {
  onboardee: [
    { label: "Accueil", href: "/accueil", icon: "home", exact: true },
    {
      label: "Mon parcours",
      href: "/parcours",
      icon: "journey",
      children: [{ label: "Missions", href: "/parcours#missions", icon: "missions" }],
    },
    { label: "Organigramme", href: "/organigramme", icon: "org" },
    { label: "Wiki interne", href: "/wiki", icon: "wiki" },
    { label: "Agenda", href: "/agenda", icon: "agenda" },
  ],
  manager: [
    {
      label: "Tableau de bord",
      href: "/manager",
      icon: "home",
      exact: true,
      children: [
        { label: "Mes onboardés", href: "/manager#onboardes", icon: "users" },
        { label: "Missions en retard", href: "/manager#retards", icon: "missions" },
      ],
    },
    { label: "Mon équipe", href: "/manager/equipe", icon: "users" },
    { label: "Organigramme", href: "/organigramme", icon: "org" },
    { label: "Agenda", href: "/agenda", icon: "agenda" },
  ],
  admin: [
    { label: "Vue globale", href: "/admin", icon: "chart", exact: true },
    {
      label: "Configuration",
      href: "/admin/configuration",
      icon: "journey",
      children: [{ label: "Sources connectées", href: "/admin/configuration#sources", icon: "plug" }],
    },
    { label: "Organigramme", href: "/admin/organigramme", icon: "org" },
    { label: "Comptes", href: "/admin/comptes", icon: "users" },
  ],
};

export const ROLE_BADGE: Record<Role, { label: string; className: string } | null> = {
  onboardee: null,
  manager: {
    label: "Manager",
    className: "bg-card text-card-foreground",
  },
  admin: {
    label: "Admin",
    className: "bg-primary text-primary-foreground",
  },
};
