"use client";

import { type MouseEvent } from "react";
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
import { isItemActive, NAV_BY_ROLE, ROLE_BADGE, type NavIconName } from "./nav-config";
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

function handleSubItemClick(
  event: MouseEvent<HTMLAnchorElement>,
  pathname: string,
  href: string,
  onNavigate?: () => void,
) {
  const [targetPath, hash] = href.split("#");
  if (hash && pathname === targetPath) {
    event.preventDefault();
    document.getElementById(hash)?.scrollIntoView({ behavior: "smooth", block: "start" });
    window.history.replaceState(null, "", href);
  }
  onNavigate?.();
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
      <nav aria-label="Navigation principale">
        <ul className="flex flex-col gap-1">
          {items.map((item) => {
            const Icon = ICONS[item.icon];
            const active = isItemActive(pathname, item);
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={onNavigate}
                  aria-current={active ? "page" : undefined}
                  className={
                    active
                      ? "flex items-center gap-3 rounded-xl bg-sidebar-accent px-3 py-2.5 font-semibold text-sidebar-accent-foreground no-underline"
                      : "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sidebar-foreground/80 no-underline transition-colors hover:bg-sidebar-accent/60 hover:text-sidebar-foreground"
                  }
                >
                  <Icon className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                  {active ? (
                    <span
                      aria-hidden="true"
                      className="ml-auto h-[7px] w-[7px] rounded-full bg-primary"
                    />
                  ) : null}
                </Link>
                {item.children?.length ? (
                  <ul className="mt-1 ml-5 flex flex-col gap-0.5 border-l border-sidebar-border/60 pl-3">
                    {item.children.map((child) => {
                      const ChildIcon = ICONS[child.icon];
                      return (
                        <li key={child.href}>
                          <Link
                            href={child.href}
                            onClick={(event) => handleSubItemClick(event, pathname, child.href, onNavigate)}
                            className="flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-sm text-sidebar-foreground/75 no-underline transition-colors hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
                          >
                            <ChildIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
                            <span>{child.label}</span>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                ) : null}
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
