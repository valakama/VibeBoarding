import { Suspense, type ReactNode } from "react";

import { requireRole } from "@/lib/auth/session";

async function ArriveeGate({ children }: { children: ReactNode }) {
  await requireRole("onboardee");
  return (
    <div className="min-h-screen bg-[var(--background,#F4F4F0)] text-[var(--foreground,#16161D)]">
      {children}
    </div>
  );
}

export default function ArriveeLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={null}>
      <ArriveeGate>{children}</ArriveeGate>
    </Suspense>
  );
}
