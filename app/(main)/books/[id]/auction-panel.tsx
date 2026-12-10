import { useEffect, useState } from "react";
import { Clock } from "lucide-react";
import { Button, buttonClass } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AuthLink } from "@/features/auth/auth-link";
import type { BookListing } from "@/features/books/api";
import { usePlaceBid } from "@/features/books/hooks";
import { formatDateTime, formatNaira, timeLeft } from "@/lib/format";
import { OwnerActions } from "./owner-actions";

/** Re-renders every 30s so countdowns stay current. */
function useNow() {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(timer);
  }, []);
  return now;
}

export function AuctionPanel({ book, isOwner, signedIn }: { book: BookListing; isOwner: boolean; signedIn: boolean }) {
  const now = useNow();
  const placeBid = usePlaceBid(book.id!);
  const ended = !book.auction_is_live || !book.auction_ends_at || new Date(book.auction_ends_at).getTime() <= now;
  const current = book.highest_bid ?? book.start_bid ?? 0;
  const minBid = book.highest_bid != null ? Math.floor(book.highest_bid) + 1 : Math.ceil(book.start_bid ?? 1);
  const bids = book.bid_count ?? 0;

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    placeBid.mutate(Number(new FormData(form).get("amount")), {
      onSuccess: () => form.reset(),
    });
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-gray-500">
            {book.highest_bid != null ? "Highest bid" : "Starting bid"}
          </p>
          <p className="text-3xl font-bold text-gray-900">
            {formatNaira(book.status === "sold" ? (book.winning_bid ?? current) : current)}
          </p>
          <p className="mt-0.5 text-xs text-gray-500">{bids === 1 ? "1 bid" : `${bids} bids`}</p>
        </div>
        <p className="flex items-center gap-1.5 text-sm font-medium text-accent-700">
          <Clock aria-hidden className="size-4" />
          {book.status === "sold"
            ? "Sold"
            : ended
              ? "Auction ended"
              : `Ends in ${timeLeft(book.auction_ends_at!, now)}`}
        </p>
      </div>
      {!ended && book.auction_ends_at && (
        <p className="mt-1 text-xs text-gray-500">Closes {formatDateTime(book.auction_ends_at)}</p>
      )}

      {ended ? null : isOwner ? (
        <OwnerActions
          bookId={book.id!}
          blocked={bids > 0 ? "You can't withdraw an auction after bids have been placed." : undefined}
        />
      ) : !signedIn ? (
        <AuthLink href={`/books/${book.id}`} className={buttonClass("primary", "mt-5 w-full sm:w-auto")}>
          Place bid
        </AuthLink>
      ) : (
        <form onSubmit={onSubmit} className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-start">
          <div className="flex-1">
            <Input
              label={`Your bid (₦${minBid.toLocaleString("en-NG")} or more)`}
              name="amount"
              type="number"
              inputMode="numeric"
              min={minBid}
              step={1}
              placeholder={String(minBid)}
              required
            />
          </div>
          <Button type="submit" loading={placeBid.isPending} className="sm:mt-6">
            Place bid
          </Button>
        </form>
      )}
    </div>
  );
}
