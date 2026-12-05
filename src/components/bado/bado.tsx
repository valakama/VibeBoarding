import Image from "next/image";

import { cn } from "@/lib/utils";

/** États de la mascotte (mascotte/README.md, mascotte/docs/IDENTITE.md). */
export const BADO_STATES = ["accueil", "pointe", "bravo", "encouragement", "reflexion", "repos", "lost"] as const;
export type BadoState = (typeof BADO_STATES)[number];

type BadoProps = {
  state: BadoState;
  /** Côté en pixels (les dessins sont carrés). */
  size?: number;
  /** SVG animé autonome (CSS embarqué) au lieu du dessin fixe. */
  animated?: boolean;
  /** Vide par défaut : Bado accompagne un texte qui porte le sens. */
  alt?: string;
  className?: string;
};

/** Bado n'apparaît qu'aux moments clés : accueil, tutoriel, bravo, retard, génération, état vide, 404. */
export function Bado({ state, size = 120, animated = false, alt = "", className }: BadoProps) {
  const src = animated ? `/bado/animated/bado-${state}.svg` : `/bado/bado-${state}.svg`;
  return (
    <Image
      src={src}
      alt={alt}
      width={size}
      height={size}
      data-state={state}
      className={cn("shrink-0 select-none", className)}
      draggable={false}
    />
  );
}
