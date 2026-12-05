"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/**
 * Renvoi vers `/bravo` côté navigateur : l'accueil est re-rendu par l'action « cocher la mission »,
 * et un `redirect()` serveur pendant ce rendu n'est pas fiable.
 */
export function RedirectToBravo() {
  const router = useRouter();
  useEffect(() => {
    router.replace("/bravo");
  }, [router]);
  return null;
}
