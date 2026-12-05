import { Suspense, type ReactNode } from "react";

import { AppShell } from "@/components/shell/AppShell";
import { NotificationBell } from "@/features/notifications/NotificationBell";
import { requireUser } from "@/lib/auth/session";

async function SharedShell({ children }: { children: ReactNode }) {
  const user = await requireUser();
  return (
    <AppShell user={user} notificationBell={<NotificationBell />}>
      {children}
    </AppShell>
  );
}

export default function SharedLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={null}>
      <SharedShell>{children}</SharedShell>
    </Suspense>
  );
}
