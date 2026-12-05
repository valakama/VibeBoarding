import type { Status } from "@/components/vb/status-pill";
import { isReservedAddress, type OutboxStatus } from "@/lib/email/send-email";

/** Statut affiché dans la boîte de démo. Un domaine réservé reste `logged` en base : on en donne la raison. */
export function emailStatus(email: { status: OutboxStatus; to: string }): { pill: Status; label: string } {
  if (email.status === "sent") return { pill: "done", label: "Envoyé" };
  if (email.status === "failed") return { pill: "late", label: "Échec" };
  if (isReservedAddress(email.to)) return { pill: "pending", label: "Non envoyé (domaine réservé)" };
  return { pill: "todo", label: "Journalisé" };
}
