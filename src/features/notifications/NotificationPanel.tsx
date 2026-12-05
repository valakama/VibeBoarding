"use client";

import { Bell } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { Bado } from "@/components/bado/bado";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

import { markAllNotificationsReadAction, markNotificationReadAction } from "./actions";
import { badgeLabel, bellLabel, timeAgo, type NotificationItem } from "./notifications";

type NotificationPanelProps = {
  items: readonly NotificationItem[];
  unread: number;
  /** Heure du serveur (ISO) : même « il y a 2 h » au rendu serveur et dans le navigateur. */
  now: string;
};

function NotificationRow({ item, now, onOpen }: { item: NotificationItem; now: Date; onOpen: () => void }) {
  return (
    <li data-read={item.read}>
      <button
        type="button"
        onClick={onOpen}
        className={cn(
          "flex w-full gap-3 rounded-xl p-3 text-left transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring",
          !item.read && "bg-secondary/50",
        )}
      >
        <span
          aria-hidden="true"
          className={cn("mt-1.5 size-2 shrink-0 rounded-full", item.read ? "bg-transparent" : "bg-primary")}
        />
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className={cn("text-sm", item.read ? "font-medium" : "font-semibold")}>
            {item.title}
            {item.read ? null : <span className="sr-only"> (non lue)</span>}
          </span>
          {item.body ? <span className="text-[13px] leading-snug text-muted-foreground">{item.body}</span> : null}
          <span className="text-xs text-muted-foreground">{timeAgo(new Date(item.createdAt), now)}</span>
        </span>
      </button>
    </li>
  );
}

function EmptyNotifications() {
  return (
    <div className="flex flex-col items-center gap-2 px-4 py-6 text-center">
      <Bado state="repos" size={88} />
      <p className="font-semibold">Rien de neuf pour l&apos;instant</p>
      <p className="text-[13px] text-muted-foreground">Bado te préviendra dès qu&apos;il se passe quelque chose.</p>
    </div>
  );
}

/** La cloche de l'en-tête : pastille des non lues et panneau des dernières notifications. */
export function NotificationPanel({ items, unread, now }: NotificationPanelProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const badge = badgeLabel(unread);
  const nowDate = new Date(now);

  function openItem(item: NotificationItem) {
    startTransition(async () => {
      if (!item.read) await markNotificationReadAction(item.id);
      if (item.href) {
        setOpen(false);
        router.push(item.href);
      } else {
        router.refresh();
      }
    });
  }

  function markAll() {
    startTransition(async () => {
      await markAllNotificationsReadAction();
      router.refresh();
    });
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label={bellLabel(unread)}
            className="relative size-11 rounded-full bg-card"
          />
        }
      >
        <Bell className="h-[18px] w-[18px]" aria-hidden="true" />
        {badge ? (
          <span
            aria-hidden="true"
            className="absolute -top-1 -right-1 grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1 text-[11px] leading-none font-bold text-primary-foreground ring-2 ring-background"
          >
            {badge}
          </span>
        ) : null}
      </PopoverTrigger>
      <PopoverContent align="end" sideOffset={8} className="w-[min(380px,calc(100vw-2rem))] gap-1 rounded-2xl p-2">
        <div className="flex items-center justify-between gap-3 px-2 pt-1 pb-1.5">
          <PopoverTitle className="font-heading text-base font-semibold">Notifications</PopoverTitle>
          {unread > 0 ? (
            <button
              type="button"
              onClick={markAll}
              disabled={isPending}
              className="text-[13px] font-semibold text-primary hover:underline disabled:opacity-50"
            >
              Tout marquer comme lu
            </button>
          ) : null}
        </div>
        {items.length === 0 ? (
          <EmptyNotifications />
        ) : (
          <ul className="flex max-h-[420px] flex-col gap-0.5 overflow-y-auto">
            {items.map((item) => (
              <NotificationRow key={item.id} item={item} now={nowDate} onOpen={() => openItem(item)} />
            ))}
          </ul>
        )}
      </PopoverContent>
    </Popover>
  );
}
