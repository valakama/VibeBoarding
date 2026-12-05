"use client";

import { useTransition } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { remindOnboardeeAction } from "@/features/manager-suivi/actions";

/** « Relancer » : rappelle à l'onboardé la mission la plus urgente (même action que le suivi manager). */
export function RemindButton({ missionId, missionTitle }: { missionId: string; missionTitle: string }) {
  const [isPending, startTransition] = useTransition();

  function remind() {
    startTransition(async () => {
      const result = await remindOnboardeeAction(missionId);
      if (result.ok) toast.success(`Relance envoyée pour « ${missionTitle} »`);
      else toast.error(result.error);
    });
  }

  return (
    <Button
      type="button"
      variant="outline"
      className="h-11 rounded-full bg-card px-5 font-semibold"
      onClick={remind}
      disabled={isPending}
      title={`Rappeler « ${missionTitle} »`}
    >
      Relancer
    </Button>
  );
}
