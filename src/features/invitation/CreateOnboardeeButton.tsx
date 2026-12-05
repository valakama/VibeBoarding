import { Plus } from "lucide-react";

import { Button } from "@/components/ui/button";

export function CreateOnboardeeButton() {
  return (
    <Button disabled className="rounded-full px-5">
      <Plus className="h-4 w-4" aria-hidden="true" />
      Créer un compte onboardé
    </Button>
  );
}
