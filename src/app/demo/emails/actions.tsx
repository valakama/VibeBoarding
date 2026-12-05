"use server";

import { redirect } from "next/navigation";

import { isDemoMode } from "@/lib/auth/demo-mode";
import { requireRole } from "@/lib/auth/session";
import { sendEmail } from "@/lib/email";

import { DEFAULT_TEST_RECIPIENT, TestEmail } from "./test-email";

/** Envoie l'e-mail de test puis affiche son aperçu. Réservé au mode démo, aux admins et managers. */
export async function sendTestEmail(formData: FormData) {
  if (!isDemoMode()) return;
  await requireRole("admin", "manager");
  const to = String(formData.get("to") ?? "").trim() || DEFAULT_TEST_RECIPIENT;
  const { id } = await sendEmail({
    to,
    subject: "E-mail de test VibeBoarding",
    react: <TestEmail appUrl={process.env.APP_URL ?? "http://localhost:3000"} />,
    kind: "test",
  });
  redirect(`/demo/emails?id=${id}`);
}
