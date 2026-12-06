"use client";

import { useState, type ReactNode } from "react";
import { Menu } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import type { CurrentUser } from "@/lib/auth/session";
import { BrandLogo } from "./BrandLogo";
import { SidebarNav } from "./SidebarNav";
import { UserMenu } from "./UserMenu";

type AppShellProps = {
  user: CurrentUser;
  notificationBell?: ReactNode;
  children: ReactNode;
};

export function AppShell({ user, notificationBell, children }: AppShellProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background text-foreground md:flex">
      <aside className="hidden md:sticky md:top-0 md:flex md:h-dvh md:w-[260px] md:shrink-0 md:flex-col md:justify-between md:gap-4 md:overflow-hidden md:bg-sidebar md:text-sidebar-foreground md:px-4 md:py-6">
        <div className="min-h-0 flex-1 overflow-y-auto pr-1">
          <SidebarNav role={user.role} />
        </div>
        <div className="shrink-0">
          <UserMenu user={user} />
        </div>
      </aside>

      <header className="flex items-center justify-between border-b border-sidebar-border bg-sidebar text-sidebar-foreground px-4 py-3 md:hidden">
        <BrandLogo />
        <div className="flex items-center gap-2">
          {notificationBell}
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger
              render={
                <Button variant="outline" size="icon" aria-label="Ouvrir le menu" />
              }
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </SheetTrigger>
            <SheetContent
              side="left"
              className="flex flex-col justify-between bg-sidebar text-sidebar-foreground p-4"
            >
              <SheetTitle className="sr-only">Navigation principale</SheetTitle>
              <SidebarNav role={user.role} onNavigate={() => setMobileOpen(false)} />
              <UserMenu user={user} />
            </SheetContent>
          </Sheet>
        </div>
      </header>

      <div className="flex min-w-0 flex-1 flex-col">
        {notificationBell ? (
          <div className="hidden items-center justify-end px-12 pt-6 md:flex">
            {notificationBell}
          </div>
        ) : null}
        <main className="flex-1 px-5 py-6 md:px-12 md:py-8">
          <div className="mx-auto flex max-w-[1120px] flex-col gap-7">{children}</div>
        </main>
      </div>
    </div>
  );
}
