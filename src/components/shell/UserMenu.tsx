"use client";

import { useRouter } from "next/navigation";
import { useRef, useSyncExternalStore } from "react";
import { ChevronDown, ChevronsUpDown, LogOut, Palette as PaletteIcon } from "lucide-react";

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
import { InitialsAvatar } from "@/components/vb/initials-avatar";
import { DEFAULT_PALETTE, PALETTE_LABELS, PALETTES, parsePalette, setPalette } from "@/components/vb/palette";
import type { CurrentUser, Role } from "@/lib/auth/session";

const ROLE_SUBTITLE: Record<Role, string> = {
  onboardee: "Onboardé · Nébula",
  manager: "Manager · Nébula",
  admin: "Admin · Nébula",
};

// Même source de vérité que PalettePicker (#7) : l'attribut data-palette de <html>, posé avant
// l'hydratation par PALETTE_SCRIPT. Le serveur rend la palette par défaut, sans désaccord.
function subscribeToPalette(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-palette"] });
  return () => observer.disconnect();
}
const currentPalette = () => parsePalette(document.documentElement.getAttribute("data-palette"));
const serverPalette = () => DEFAULT_PALETTE;

/** « Paul Lefèvre » → « Paul ». */
function firstNameOf(name: string): string {
  return name.trim().split(/\s+/)[0] ?? name;
}

type UserMenuVariant = "sidebar" | "compact";

// Barre latérale : menu au-dessus de la carte. En-tête : menu sous le déclencheur, aligné à droite.
const MENU_PLACEMENT = {
  sidebar: { side: "top", align: "start" },
  compact: { side: "bottom", align: "end" },
} as const satisfies Record<UserMenuVariant, { side: "top" | "bottom"; align: "start" | "end" }>;

type UserMenuProps = {
  user: CurrentUser;
  /** « sidebar » (défaut) : carte pleine largeur, menu vers le haut. « compact » : avatar et prénom, menu vers le bas. */
  variant?: UserMenuVariant;
};

export function UserMenu({ user, variant = "sidebar" }: UserMenuProps) {
  const router = useRouter();
  const palette = useSyncExternalStore(subscribeToPalette, currentPalette, serverPalette);
  const logoutForm = useRef<HTMLFormElement>(null);

  function handlePaletteChange(value: string) {
    setPalette(parsePalette(value));
    router.refresh();
  }

  // Déconnexion en POST seulement (#74). Le formulaire vit hors du portail du menu, que Base UI
  // démonte à la fermeture, au moment même du clic : l'envoi ne dépend pas de ce démontage.
  return (
    <>
      <form ref={logoutForm} action="/deconnexion" method="post" hidden />
      <DropdownMenu>
        {variant === "compact" ? (
          <DropdownMenuTrigger className="flex items-center gap-2 rounded-full py-1 pr-3 pl-1 text-sm transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring">
            <InitialsAvatar name={user.name} size="sm" tone="neutral" />
            <span className="font-semibold text-foreground">{firstNameOf(user.name)}</span>
            <ChevronDown className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          </DropdownMenuTrigger>
        ) : (
          <DropdownMenuTrigger className="mt-auto flex w-full items-center gap-3 rounded-[14px] bg-card p-3 text-left transition-colors hover:bg-card/80 focus-visible:outline-2 focus-visible:outline-ring">
            <InitialsAvatar name={user.name} tone="neutral" />
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="truncate font-semibold text-foreground">{user.name}</span>
              <span className="truncate text-[13px] text-muted-foreground">{ROLE_SUBTITLE[user.role]}</span>
            </span>
            <ChevronsUpDown className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          </DropdownMenuTrigger>
        )}
        <DropdownMenuContent {...MENU_PLACEMENT[variant]} className="w-60">
          <DropdownMenuGroup>
            <DropdownMenuLabel className="flex items-center gap-2">
              <PaletteIcon className="size-3.5" aria-hidden="true" />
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
          <DropdownMenuItem className="flex items-center gap-2" onClick={() => logoutForm.current?.requestSubmit()}>
            <LogOut className="size-4" aria-hidden="true" />
            Se déconnecter
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
}
