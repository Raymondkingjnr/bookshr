import { useState } from "react";
import { AlertTriangle, CalendarClock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatDateTime } from "@/lib/format";
import { isSwapOverdue } from "./rules";
import { useActiveSwap, useCompleteSwap } from "./hooks";

type ActiveSwapProps = {
  bookId: string;
  /** Shown when there's no swap this reader is part of (or it's still loading). */
  fallback?: React.ReactNode;
  /** Tighter layout for under a book card. */
  compact?: boolean;
};

/**
 * Due date, "Overdue" and "Mark as returned" for a book on exchange. Renders only for the swap's two parties:
 * RLS returns the swap to nobody else.
 */
export function ActiveSwap({ bookId, fallback = null, compact = false }: ActiveSwapProps) {
  const swap = useActiveSwap(bookId);
  const complete = useCompleteSwap();
  const [confirming, setConfirming] = useState(false);

  if (!swap.data) return <>{fallback}</>;
  const { id, due_at } = swap.data;
  const overdue = isSwapOverdue(due_at);

  return (
    <div
      className={`flex flex-col gap-2.5 rounded-xl ${overdue ? "bg-red-100/60" : "bg-cream-50"} ${compact ? "p-2.5" : "mt-5 p-4"}`}
    >
      <div className={`flex flex-col gap-0.5 ${compact ? "text-xs" : "text-sm"}`}>
        {overdue ? (
          <p className="flex items-center gap-1.5 font-semibold text-red-600">
            <AlertTriangle aria-hidden className="size-3.5 shrink-0" />
            Overdue
          </p>
        ) : (
          <p className="flex items-center gap-1.5 font-medium text-gray-900">
            <CalendarClock aria-hidden className="size-3.5 shrink-0" />
            On exchange
          </p>
        )}
        {due_at && (
          <p className="text-gray-500">
            {overdue ? "Was due back" : "Due back"} {formatDateTime(due_at)}
          </p>
        )}
      </div>

      {confirming ? (
        <div className="flex flex-col gap-2">
          <p className={`text-gray-900 ${compact ? "text-xs" : "text-sm"}`}>
            Both books in this swap will be available again. Only confirm once they&apos;re back with their owners.
          </p>
          <div className={`flex gap-2 ${compact ? "flex-col" : "flex-col sm:flex-row"}`}>
            <Button
              variant="outline"
              onClick={() => setConfirming(false)}
              disabled={complete.isPending}
              className={compact ? "h-8" : ""}
            >
              Cancel
            </Button>
            <Button
              loading={complete.isPending}
              onClick={() => complete.mutate(id, { onSettled: () => setConfirming(false) })}
              className={compact ? "h-8" : ""}
            >
              Confirm returned
            </Button>
          </div>
        </div>
      ) : (
        <Button
          variant={overdue ? "primary" : "outline"}
          onClick={() => setConfirming(true)}
          className={compact ? "h-8 w-full" : "sm:self-start"}
        >
          Mark as returned
        </Button>
      )}
    </div>
  );
}
