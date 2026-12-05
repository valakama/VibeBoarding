"use server";

import { revalidatePath } from "next/cache";

import { requireRole } from "@/lib/auth/session";
import { isDemoMode } from "@/lib/auth/demo-mode";
import { toIsoDate } from "@/lib/domain";

import { runReminders, runSummary } from "./relances";
import { remindersDeps } from "./store";

export type RunRemindersResult = { ok: true; message: string } | { ok: false; error: string };

/** Bouton de démo de la vue admin : lance les relances du jour comme le ferait le cron. */
export async function runRemindersAction(): Promise<RunRemindersResult> {
  await requireRole("admin");
  if (!isDemoMode()) return { ok: false, error: "Disponible seulement en mode démo." };
  const result = await runReminders(toIsoDate(new Date()), remindersDeps);
  revalidatePath("/", "layout");
  return { ok: true, message: runSummary(result) };
}
