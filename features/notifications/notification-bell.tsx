import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeftRight, Bell, CircleCheck, CircleX, Gavel, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { timeAgo } from "@/lib/format";
import type { AppNotification, NotificationType } from "./api";
import {
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
  useNotifications,
  useNotificationsRealtime,
  useUnreadCount,
} from "./hooks";

const ICON: Record<NotificationType, { Icon: typeof Bell; className: string }> = {
  exchange_requested: { Icon: ArrowLeftRight, className: "bg-accent-100 text-accent-700" },
  exchange_accepted: { Icon: CircleCheck, className: "bg-primary-50 text-primary-600" },
  exchange_declined: { Icon: CircleX, className: "bg-gray-100 text-gray-500" },
  bid_placed: { Icon: Gavel, className: "bg-accent-100 text-accent-700" },
  auction_won: { Icon: Trophy, className: "bg-primary-50 text-primary-600" },
  auction_sold: { Icon: Trophy, className: "bg-accent-100 text-accent-700" },
};

function Message({ notification }: { notification: AppNotification }) {
  const { type, actor, exchange, book } = notification;
  const bookTitle = <strong className="font-semibold">{book?.title ?? "your book"}</strong>;
  if (type === "bid_placed") {
    return (
      <>
        <strong className="font-semibold">{actor?.full_name ?? "A reader"}</strong> placed a bid on {bookTitle}
      </>
    );
  }
  if (type === "auction_won") {
    return (
      <>
        You won the auction for <strong className="font-semibold">{book?.title ?? "a book"}</strong>. Chat with the
        owner on WhatsApp to arrange the handover.
      </>
    );
  }
  if (type === "auction_sold") {
    return (
      <>
        <strong className="font-semibold">{actor?.full_name ?? "A reader"}</strong> won your auction for {bookTitle}.
        Message them on WhatsApp.
      </>
    );
  }
  const requested = <strong className="font-semibold">{exchange?.requested?.title ?? "your book"}</strong>;
  if (type === "exchange_requested") {
    return (
      <>
        <strong className="font-semibold">{actor?.full_name ?? "A reader"}</strong> wants to swap{" "}
        <strong className="font-semibold">{exchange?.offered?.title ?? "a book"}</strong> for {requested}
      </>
    );
  }
  return (
    <>
      <strong className="font-semibold">{actor?.full_name ?? "The owner"}</strong>{" "}
      {type === "exchange_accepted" ? "accepted" : "rejected"} your swap request for {requested}
    </>
  );
}

function NotificationItem({ notification, onOpen }: { notification: AppNotification; onOpen: () => void }) {
  const markRead = useMarkNotificationRead();
  const { Icon, className } = ICON[notification.type];
  const unread = !notification.read_at;
  const bookId = notification.exchange?.requested?.id ?? notification.book?.id;

  const body = (
    <>
      <span aria-hidden className={`flex size-6 shrink-0 items-center justify-center rounded-full ${className}`}>
        <Icon className="size-4" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm wrap-break-word text-gray-900">
          <Message notification={notification} />
        </span>
        <span className="mt-0.5 block text-xs text-gray-500">{timeAgo(notification.created_at)}</span>
      </span>
      {unread && (
        <span className="mt-1.5 size-2 shrink-0 rounded-full bg-accent-500">
          <span className="sr-only">Unread</span>
        </span>
      )}
    </>
  );
  const rowClass = `flex gap-3 px-4 py-3 text-left transition-colors ${unread ? "bg-primary-50/50" : ""}`;

  return (
    <li>
      {bookId ? (
        <Link
          href={`/books/${bookId}`}
          onClick={() => {
            if (unread) markRead.mutate(notification.id);
            onOpen();
          }}
          className={`${rowClass} hover:bg-cream-100 focus-visible:bg-cream-100 focus-visible:outline-none`}
        >
          {body}
        </Link>
      ) : (
        <div className={rowClass}>{body}</div>
      )}
    </li>
  );
}

function NotificationPanel({ userId, onClose }: { userId: string; onClose: () => void }) {
  const { data, isPending, isError, refetch } = useNotifications(userId);
  const markAll = useMarkAllNotificationsRead(userId);
  const hasUnread = data?.some((n) => !n.read_at);
  return (
    <div
      id="notifications-panel"
      role="dialog"
      aria-labelledby="notifications-heading"
      className="fixed inset-x-4 top-18 z-40 flex max-h-[70vh] flex-col overflow-hidden rounded-xl border-(length:--border-width-default) border-gray-100 bg-white shadow-lg sm:absolute sm:inset-x-auto sm:top-auto sm:right-0 sm:mt-2 sm:max-h-112 sm:w-96"
    >
      <div className="flex items-center justify-between gap-3 border-b-(length:--border-width-default) border-gray-100 px-4 py-3">
        <h2 id="notifications-heading" className="text-sm font-bold text-gray-900">
          Notifications
        </h2>
        {hasUnread && (
          <button
            type="button"
            disabled={markAll.isPending}
            onClick={() => markAll.mutate()}
            className="rounded-md px-2 py-1 text-xs font-medium text-primary-600 transition-colors hover:bg-primary-50 focus-visible:outline-2 focus-visible:outline-primary-500 disabled:opacity-50"
          >
            {markAll.isPending ? "Marking…" : "Mark all as read"}
          </button>
        )}
      </div>

      <div className="overflow-y-auto overscroll-contain">
        {isPending ? (
          <ul aria-busy="true" aria-label="Loading notifications">
            {[1, 2, 3].map((i) => (
              <li key={i} className="flex gap-3 px-4 py-3">
                <span className="size-9 shrink-0 animate-pulse rounded-full bg-gray-100" />
                <span className="flex-1 space-y-2 pt-1">
                  <span className="block h-3.5 w-11/12 animate-pulse rounded bg-gray-100" />
                  <span className="block h-3 w-1/4 animate-pulse rounded bg-gray-100" />
                </span>
              </li>
            ))}
          </ul>
        ) : isError ? (
          <div className="flex flex-col items-center gap-3 px-6 py-8 text-center">
            <p className="text-sm text-gray-500">We couldn&apos;t load your notifications.</p>
            <Button variant="outline" onClick={() => refetch()}>
              Try again
            </Button>
          </div>
        ) : data.length === 0 ? (
          <div className="flex flex-col items-center px-6 py-10 text-center">
            <span
              aria-hidden
              className="flex size-11 items-center justify-center rounded-full bg-cream-100 text-gray-500"
            >
              <Bell className="size-5" />
            </span>
            <p className="mt-3 text-sm font-semibold text-gray-900">No notifications yet</p>
            <p className="mt-1 max-w-60 text-xs text-gray-500">
              Swap requests, replies, bids and auction results show up here.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-gray-100">
            {data.map((n) => (
              <NotificationItem key={n.id} notification={n} onOpen={onClose} />
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

/** Header bell for signed-in readers: unread badge, live updates and the notifications panel. */
export function NotificationBell({ userId }: { userId: string }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const { data: unread = 0 } = useUnreadCount(userId);
  useNotificationsRealtime(userId);

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-label={unread > 0 ? `Notifications, ${unread} unread` : "Notifications"}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? "notifications-panel" : undefined}
        onClick={() => setOpen((o) => !o)}
        className="relative flex size-9 items-center justify-center rounded-full text-gray-900 transition-colors hover:bg-cream-100 focus-visible:outline-2 focus-visible:outline-primary-500"
      >
        <Bell aria-hidden className="size-5" />
        {unread > 0 && (
          <span
            aria-hidden
            className="absolute -top-0.5 -right-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-accent-500 px-1 text-xs leading-none font-semibold text-white ring-2 ring-white"
          >
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </button>
      {open && <NotificationPanel userId={userId} onClose={() => setOpen(false)} />}
    </div>
  );
}
