import { Suspense, type ReactNode } from "react";

import { AppShell } from "@/components/shell/AppShell";
import { NotificationBell } from "@/features/notifications/NotificationBell";
import { requireRole } from "@/lib/auth/session";

async function AdminShell({ children }: { children: ReactNode }) {
  const user = await requireRole("admin");
  return (
    <AppShell user={user} notificationBell={<NotificationBell />}>
      {children}
    </AppShell>
  );
}

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={null}>
      <AdminShell>{children}</AdminShell>
    </Suspense>
  );
}
