"use server";

import { redirect } from "next/navigation";

import { sendEmail } from "@/lib/email";

import { DEFAULT_TEST_RECIPIENT, TestEmail } from "./test-email";

/** Envoie l'e-mail de test puis affiche son aperçu. Réservé au mode démo. */
export async function sendTestEmail(formData: FormData) {
  if (process.env.DEMO_MODE !== "true") return;
  const to = String(formData.get("to") ?? "").trim() || DEFAULT_TEST_RECIPIENT;
  const { id } = await sendEmail({
    to,
    subject: "E-mail de test VibeBoarding",
    react: <TestEmail appUrl={process.env.APP_URL ?? "http://localhost:3000"} />,
    kind: "test",
  });
  redirect(`/demo/emails?id=${id}`);
}
