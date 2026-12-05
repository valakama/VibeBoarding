import { Bell } from "lucide-react";

import { Button } from "@/components/ui/button";

export function NotificationBell() {
  return (
    <Button
      type="button"
      variant="outline"
      size="icon"
      aria-label="Notifications"
      className="size-11 rounded-full bg-card"
    >
      <Bell className="h-[18px] w-[18px]" aria-hidden="true" />
    </Button>
  );
}
