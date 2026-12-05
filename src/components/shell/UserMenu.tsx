"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ChevronsUpDown, LogOut, Palette as PaletteIcon } from "lucide-react";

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
import {
  DEFAULT_PALETTE,
  PALETTE_LABELS,
  PALETTES,
  readPaletteCookie,
  setPalette,
  type Palette,
} from "@/components/vb/palette";
import type { CurrentUser, Role } from "@/lib/auth/session";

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

type UserMenuProps = {
  user: CurrentUser;
};

export function UserMenu({ user }: UserMenuProps) {
  const router = useRouter();
  const [palette, setPaletteState] = useState<Palette>(() =>
    typeof document === "undefined" ? DEFAULT_PALETTE : readPaletteCookie(),
  );
  const initials = getInitials(user.name);

  function handlePaletteChange(value: string) {
    const nextPalette = value as Palette;
    setPaletteState(nextPalette);
    setPalette(nextPalette);
    router.refresh();
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="mt-auto flex w-full items-center gap-3 rounded-[14px] bg-card p-3 text-left transition-colors hover:bg-card/80 focus-visible:outline-2 focus-visible:outline-ring">
        <span className="grid h-[38px] w-[38px] shrink-0 place-items-center rounded-full bg-background text-sm font-bold text-foreground">
          {initials}
        </span>
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="truncate font-semibold text-foreground">{user.name}</span>
          <span className="truncate text-[13px] text-muted-foreground">
            {ROLE_SUBTITLE[user.role]}
          </span>
        </span>
        <ChevronsUpDown className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
      </DropdownMenuTrigger>
      <DropdownMenuContent side="top" align="start" className="w-60">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="flex items-center gap-2">
            <PaletteIcon className="h-3.5 w-3.5" aria-hidden="true" />
            Palette de couleurs
          </DropdownMenuLabel>
          <DropdownMenuRadioGroup value={palette} onValueChange={handlePaletteChange}>
            {PALETTES.map((id) => (
              <DropdownMenuRadioItem key={id} value={id}>
                {PALETTE_LABELS[id]}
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
