import { Suspense, type ReactNode } from "react";

import { AppShell } from "@/components/shell/AppShell";
import { NotificationBell } from "@/features/notifications/NotificationBell";
import { requireRole } from "@/lib/auth/session";

async function OnboardeeShell({ children }: { children: ReactNode }) {
  const user = await requireRole("onboardee");
  return (
    <AppShell user={user} notificationBell={<NotificationBell />}>
      {children}
    </AppShell>
  );
}

export default function OnboardeeLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={null}>
      <OnboardeeShell>{children}</OnboardeeShell>
    </Suspense>
  );
}
