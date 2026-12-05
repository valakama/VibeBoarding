"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  BookOpen,
  Calendar,
  GitBranch,
  Home,
  ListChecks,
  Network,
  Plug,
  Users,
} from "lucide-react";

import type { Role } from "@/lib/auth/session";
import { NAV_BY_ROLE, ROLE_BADGE, type NavIconName } from "./nav-config";
import { BrandLogo } from "./BrandLogo";

const ICONS: Record<NavIconName, typeof Home> = {
  home: Home,
  journey: GitBranch,
  missions: ListChecks,
  org: Network,
  wiki: BookOpen,
  agenda: Calendar,
  users: Users,
  chart: BarChart3,
  plug: Plug,
};

function isItemActive(pathname: string, href: string): boolean {
  if (href.includes("#")) {
    return false;
  }
  if (href === "/accueil" || href === "/manager" || href === "/admin") {
    return pathname === href;
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

type SidebarNavProps = {
  role: Role;
  onNavigate?: () => void;
};

export function SidebarNav({ role, onNavigate }: SidebarNavProps) {
  const pathname = usePathname() ?? "";
  const items = NAV_BY_ROLE[role];
  const badge = ROLE_BADGE[role];

  return (
    <div className="flex flex-col gap-6">
      <BrandLogo />
      {badge ? (
        <span
          className={`self-start ml-2 rounded-full px-2.5 py-1 text-xs font-bold tracking-[0.06em] uppercase ${badge.className}`}
        >
          {badge.label}
        </span>
      ) : null}
      <nav aria-label="Navigation principale" className="flex flex-col gap-1">
        {items.map((item) => {
          const Icon = ICONS[item.icon];
          const active = isItemActive(pathname, item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={
                active
                  ? "flex items-center gap-3 rounded-xl bg-[var(--sidebar-accent,#F7CBBE)] px-3 py-2.5 font-semibold text-[#16161D] no-underline"
                  : "flex items-center gap-3 rounded-xl px-3 py-2.5 text-[#6B4A3E] no-underline transition-colors hover:bg-[var(--sidebar-accent,#F7CBBE)]/60 hover:text-[#16161D]"
              }
            >
              <Icon className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
              <span>{item.label}</span>
              {active ? (
                <span
                  aria-hidden="true"
                  className="ml-auto h-[7px] w-[7px] rounded-full bg-[var(--primary,#7A2E5A)]"
                />
              ) : null}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
