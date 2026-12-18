import { CalendarDays, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { Button, buttonClass } from "@/components/ui/button";
import { BookCover } from "@/features/books/book-cover";
import { formatDateTime, initials, whatsappUrl } from "@/lib/format";
import type { BookRequest } from "./api";
import { isSwapOverdue } from "./rules";
import { useRespondToSwap } from "./hooks";

const STATUS: Record<BookRequest["status"], { label: string; className: string }> = {
  pending: { label: "Pending", className: "bg-accent-100 text-accent-700" },
  accepted: { label: "Accepted", className: "bg-primary-50 text-primary-600" },
  declined: { label: "Rejected", className: "bg-gray-100 text-gray-500" },
  cancelled: { label: "Cancelled", className: "bg-gray-100 text-gray-500" },
  completed: { label: "Completed", className: "bg-cream-100 text-gray-900" },
};

export function RequestCard({ request }: { request: BookRequest }) {
  const respond = useRespondToSwap();
  const { requester, offered, status } = request;
  const name = requester?.full_name ?? "A reader";
  const busy = (accept: boolean) => respond.isPending && respond.variables?.accept === accept;
  const answer = (accept: boolean) => respond.mutate({ exchangeId: request.id, accept });
  const overdue = status === "accepted" && isSwapOverdue(request.due_at);
  const badge = overdue ? { label: "Overdue", className: "bg-red-100 text-red-600" } : STATUS[status];
  const chat =
    status === "accepted" &&
    requester?.phone_number &&
    whatsappUrl(
      requester.phone_number,
      `Hi ${name}, I've accepted your Bookshr swap request. When and where can we meet for the handover?`,
    );

  return (
    <li className="bg-(var(--background)) flex min-w-0 gap-3 rounded-xl p-3 shadow-md sm:gap-5 sm:p-5">
      <div className="w-14 shrink-0 sm:w-20">
        {offered ? (
          <BookCover id={offered.id} title={offered.title} author={offered.author} coverUrl={offered.cover_url} />
        ) : (
          <div className="aspect-3/4 rounded-md bg-gray-100" />
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-3 sm:gap-3.5">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium text-gray-500">Offering</p>
            <h4 className="truncate text-base font-bold text-gray-900">{offered?.title ?? "Book unavailable"}</h4>
            {offered?.author && <p className="truncate text-sm text-gray-500">by {offered.author}</p>}
          </div>
          <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ${badge.className}`}>
            {badge.label}
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          <span
            aria-hidden
            className="flex size-8 shrink-0 items-center justify-center rounded-full bg-accent-100 text-xs font-bold text-accent-700"
          >
            {initials(name)}
          </span>
          <div className="min-w-0 text-sm">
            <p className="truncate font-medium text-gray-900">{name}</p>
            <p className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-gray-500">
              {requester?.state && (
                <span className="flex items-center gap-1">
                  <MapPin aria-hidden className="size-3.5" />
                  {requester.state}
                </span>
              )}
              <span className="flex items-center gap-1">
                <CalendarDays aria-hidden className="size-3.5" />
                Wants it for {request.period_days} {request.period_days === 1 ? "day" : "days"}
              </span>
            </p>
          </div>
        </div>

        {request.message && (
          <blockquote className="min-w-0 border-l-2 border-gray-200 pl-3 text-sm break-words whitespace-pre-line text-gray-900">
            {request.message}
          </blockquote>
        )}

        {status === "accepted" && requester && (requester.phone_number || requester.email) && (
          <div className="flex min-w-0 flex-col gap-1 text-sm text-gray-900 sm:flex-row sm:flex-wrap sm:gap-x-4">
            {requester.phone_number && (
              <a
                href={`tel:${requester.phone_number}`}
                className="flex min-w-0 items-center gap-1.5 break-all hover:underline"
              >
                <Phone aria-hidden className="size-4 text-gray-500" />
                {requester.phone_number}
              </a>
            )}
            {requester.email && (
              <a
                href={`mailto:${requester.email}`}
                className="flex min-w-0 items-center gap-1.5 break-all hover:underline"
              >
                <Mail aria-hidden className="size-4 shrink-0 text-gray-500" />
                {requester.email}
              </a>
            )}
          </div>
        )}
        {chat && (
          <a
            href={chat}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonClass("whatsapp", "self-stretch sm:self-start")}
          >
            <MessageCircle aria-hidden className="size-4" />
            Message on WhatsApp
          </a>
        )}

        <div className="flex min-w-0 flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="min-w-0 text-xs text-gray-500">
            Requested {formatDateTime(request.created_at)}
            {status === "accepted" &&
              request.due_at &&
              ` · ${overdue ? "Was due back" : "Due back"} ${formatDateTime(request.due_at)}`}
          </p>
          {status === "pending" && (
            <div className="flex w-full gap-2 sm:w-auto">
              <Button
                variant="outline"
                loading={busy(false)}
                disabled={respond.isPending}
                onClick={() => answer(false)}
                className="min-w-0 flex-1 sm:w-37.5 sm:flex-none"
              >
                Reject
              </Button>
              <Button
                loading={busy(true)}
                disabled={respond.isPending}
                onClick={() => answer(true)}
                className="min-w-0 flex-1 sm:w-37.5 sm:flex-none"
              >
                Accept
              </Button>
            </div>
          )}
        </div>
      </div>
    </li>
  );
}
