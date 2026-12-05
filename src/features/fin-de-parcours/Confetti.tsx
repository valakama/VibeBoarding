"use client";

import confetti from "canvas-confetti";
import { useEffect } from "react";

const COLORS = ["#7a2e5a", "#ec5638", "#efb3a1", "#1b6b43", "#fbddd4"];

/** Deux salves de confettis depuis les côtés, sauf si l'utilisateur préfère réduire les animations. */
export function Confetti() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const burst = { particleCount: 90, spread: 70, startVelocity: 55, colors: COLORS };
    confetti({ ...burst, angle: 60, origin: { x: 0, y: 0.7 } });
    confetti({ ...burst, angle: 120, origin: { x: 1, y: 0.7 } });
    const later = window.setTimeout(() => confetti({ ...burst, particleCount: 120, origin: { x: 0.5, y: 0.3 } }), 600);
    return () => window.clearTimeout(later);
  }, []);

  return null;
}
