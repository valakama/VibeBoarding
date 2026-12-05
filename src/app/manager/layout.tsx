import { Suspense, type ReactNode } from "react";

import { AppShell } from "@/components/shell/AppShell";
import { NotificationBell } from "@/features/notifications/NotificationBell";
import { requireRole } from "@/lib/auth/session";

async function ManagerShell({ children }: { children: ReactNode }) {
  const user = await requireRole("manager");
  return (
    <AppShell user={user} notificationBell={<NotificationBell />}>
      {children}
    </AppShell>
  );
}

export default function ManagerLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={null}>
      <ManagerShell>{children}</ManagerShell>
    </Suspense>
  );
}
