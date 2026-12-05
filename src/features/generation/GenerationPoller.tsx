"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";

import { startGeneration } from "./actions";

type GenerationPollerProps = {
  /** Lance la génération au montage (statut `profile_validated` ou `generating`). */
  start: boolean;
  intervalMs: number;
};

/** Ne rend rien : lance la génération une fois, puis rafraîchit la page jusqu'à ce que le statut change. */
export function GenerationPoller({ start, intervalMs }: GenerationPollerProps) {
  const router = useRouter();
  const started = useRef(false);

  useEffect(() => {
    if (start && !started.current) {
      started.current = true;
      startGeneration().catch(() => undefined);
    }
    const timer = setInterval(() => router.refresh(), intervalMs);
    return () => clearInterval(timer);
  }, [start, intervalMs, router]);

  return null;
}
