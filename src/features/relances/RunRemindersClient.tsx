"use client";

import { BellRing } from "lucide-react";
import { useTransition } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";

import { runRemindersAction } from "./actions";

export function RunRemindersClient() {
  const [isPending, startTransition] = useTransition();

  function run() {
    startTransition(async () => {
      const result = await runRemindersAction();
      if (result.ok) toast.success(result.message);
      else toast.error(result.error);
    });
  }

  return (
    <Button
      type="button"
      variant="outline"
      className="h-11 gap-2 rounded-full bg-card px-5 font-semibold"
      onClick={run}
      disabled={isPending}
    >
      <BellRing className="size-4" aria-hidden="true" />
      {isPending ? "Relances en cours…" : "Lancer les relances"}
    </Button>
  );
}
