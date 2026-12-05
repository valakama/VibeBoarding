"use client";

import { useLayoutEffect } from "react";

import { PALETTE_SCRIPT, readPaletteCookie } from "./palette";

/**
 * À placer dans <head> du layout racine. Le script pose `data-palette` avant le premier rendu
 * (pas de flash, layout statique avec cacheComponents). En développement, le double montage
 * du Strict Mode efface l'attribut de <html> : l'effet le repose (sans effet en production).
 * Voir node_modules/next/dist/docs/app/guides/preventing-flash-before-hydration.md.
 */
export function PaletteScript() {
  useLayoutEffect(() => {
    document.documentElement.setAttribute("data-palette", readPaletteCookie());
  }, []);

  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: PALETTE_SCRIPT }}
    />
  );
}
