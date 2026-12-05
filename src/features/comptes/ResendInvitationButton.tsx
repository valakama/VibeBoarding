"use client";

import { Mail } from "lucide-react";
import { useTransition } from "react";
import { toast } from "sonner";

import { resendInvitation } from "./actions";

export function ResendInvitationButton({ onboardingId, name }: { onboardingId: string; name: string }) {
  const [pending, startTransition] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      aria-label={`Renvoyer l'invitation à ${name}`}
      onClick={() =>
        startTransition(async () => {
          const result = await resendInvitation(onboardingId);
          if (result.ok) toast.success(result.message);
          else toast.error(result.error);
        })
      }
      className="inline-flex h-8 items-center gap-1.5 rounded-full border border-input bg-card px-3 text-xs font-semibold whitespace-nowrap hover:bg-muted disabled:opacity-60"
    >
      <Mail className="size-3.5" aria-hidden="true" />
      {pending ? "Envoi…" : "Renvoyer l'invitation"}
    </button>
  );
}
