import { Bell } from "lucide-react";

import { Button } from "@/components/ui/button";

export function NotificationBell() {
  return (
    <Button
      type="button"
      variant="outline"
      size="icon"
      aria-label="Notifications"
      className="h-11 w-11 rounded-full border-[#D9D8D0] bg-white"
    >
      <Bell className="h-[18px] w-[18px]" aria-hidden="true" />
    </Button>
  );
}
