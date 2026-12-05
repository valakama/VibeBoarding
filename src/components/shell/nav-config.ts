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

export type NavItem = {
  label: string;
  href: string;
  icon: NavIconName;
};

export const NAV_BY_ROLE: Record<Role, NavItem[]> = {
  onboardee: [
    { label: "Accueil", href: "/accueil", icon: "home" },
    { label: "Mon parcours", href: "/parcours", icon: "journey" },
    { label: "Missions", href: "/parcours#missions", icon: "missions" },
    { label: "Organigramme", href: "/organigramme", icon: "org" },
    { label: "Wiki interne", href: "/wiki", icon: "wiki" },
    { label: "Agenda", href: "/agenda", icon: "agenda" },
  ],
  manager: [
    { label: "Tableau de bord", href: "/manager", icon: "home" },
    { label: "Mes onboardés", href: "/manager#onboardes", icon: "users" },
    { label: "Missions", href: "/manager#retards", icon: "missions" },
    { label: "Mon équipe", href: "/manager/equipe", icon: "users" },
    { label: "Organigramme", href: "/organigramme", icon: "org" },
    { label: "Agenda", href: "/agenda", icon: "agenda" },
  ],
  admin: [
    { label: "Vue globale", href: "/admin", icon: "chart" },
    { label: "Configuration", href: "/admin/configuration", icon: "journey" },
    { label: "Sources connectées", href: "/admin/configuration#sources", icon: "plug" },
    { label: "Organigramme", href: "/admin/organigramme", icon: "org" },
    { label: "Comptes", href: "/admin/comptes", icon: "users" },
  ],
};

export const ROLE_BADGE: Record<Role, { label: string; className: string } | null> = {
  onboardee: null,
  manager: {
    label: "Manager",
    className: "bg-white text-foreground",
  },
  admin: {
    label: "Admin",
    className: "bg-primary text-primary-foreground",
  },
};
