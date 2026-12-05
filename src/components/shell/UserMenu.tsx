"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ChevronsUpDown, LogOut, Palette } from "lucide-react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { CurrentUser, Role } from "@/lib/auth/session";
import { PALETTES, type PaletteId } from "./nav-config";

const ROLE_SUBTITLE: Record<Role, string> = {
  onboardee: "Onboardé · Nébula",
  manager: "Manager · Nébula",
  admin: "Admin · Nébula",
};

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function readPaletteCookie(): PaletteId {
  if (typeof document === "undefined") return "corail-prune";
  const match = document.cookie.match(/(?:^|;\s*)vb-palette=([^;]+)/);
  const val = match?.[1] as PaletteId | undefined;
  return PALETTES.some((p) => p.id === val) ? (val as PaletteId) : "corail-prune";
}

type UserMenuProps = {
  user: CurrentUser;
};

export function UserMenu({ user }: UserMenuProps) {
  const router = useRouter();
  const [palette, setPalette] = useState<PaletteId>(() => readPaletteCookie());
  const initials = getInitials(user.name);

  function handlePaletteChange(value: string) {
    const nextPalette = value as PaletteId;
    setPalette(nextPalette);
    document.cookie = `vb-palette=${nextPalette}; path=/; max-age=31536000; samesite=lax`;
    router.refresh();
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="mt-auto flex w-full items-center gap-3 rounded-[14px] bg-[#FDEEE8] p-3 text-left transition-colors hover:bg-[#FDEEE8]/80 focus-visible:outline-2 focus-visible:outline-[var(--ring,#7A2E5A)]">
        <span className="grid h-[38px] w-[38px] shrink-0 place-items-center rounded-full bg-white text-sm font-bold text-[#16161D]">
          {initials}
        </span>
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="truncate font-semibold text-[#16161D]">{user.name}</span>
          <span className="truncate text-[13px] text-[#6B4A3E]">
            {ROLE_SUBTITLE[user.role]}
          </span>
        </span>
        <ChevronsUpDown className="h-4 w-4 shrink-0 text-[#6B4A3E]" aria-hidden="true" />
      </DropdownMenuTrigger>
      <DropdownMenuContent side="top" align="start" className="w-60">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="flex items-center gap-2">
            <Palette className="h-3.5 w-3.5" aria-hidden="true" />
            Palette de couleurs
          </DropdownMenuLabel>
          <DropdownMenuRadioGroup value={palette} onValueChange={handlePaletteChange}>
            {PALETTES.map((p) => (
              <DropdownMenuRadioItem key={p.id} value={p.id}>
                {p.label}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem render={<Link href="/deconnexion" className="flex items-center gap-2" />}>
          <LogOut className="h-4 w-4" aria-hidden="true" />
          Se déconnecter
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
