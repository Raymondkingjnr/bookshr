import { useEffect, useState } from "react";
import Link from "next/link";
import { Clock, MessageCircle, Trophy } from "lucide-react";
import { Button, buttonClass } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AuthLink } from "@/features/auth/auth-link";
import type { BookListing } from "@/features/books/api";
import { usePlaceBid } from "@/features/books/hooks";
import { isUnbidExpiredAuction } from "@/features/books/rules";
import { useMyProfile, useProfile } from "@/features/profiles/hooks";
import { formatDateTime, formatNaira, timeLeft, whatsappUrl } from "@/lib/format";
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

/** After the auction closes: the owner gets a WhatsApp link to the winner; the winner is told they won. */
function AuctionResult({ book, isOwner, userId }: { book: BookListing; isOwner: boolean; userId?: string }) {
  const winner = useProfile(isOwner ? book.winner_id! : undefined);
  const isWinner = !!userId && userId === book.winner_id;
  if (!isOwner && !isWinner) return null;

  const box = "mt-5 rounded-xl border-(length:--border-width-default) border-gray-100 bg-cream-100 p-4 text-sm";
  if (isWinner) {
    return (
      <div className={box}>
        <p className="flex items-center gap-2 font-semibold text-gray-900">
          <Trophy aria-hidden className="size-4 text-primary-600" /> You won this auction
        </p>
        <p className="mt-1 text-gray-500">Chat with the owner on WhatsApp below to arrange payment and handover.</p>
      </div>
    );
  }

  const name = winner.data?.full_name ?? "the winner";
  const phone = winner.data?.phone_number;
  const chat =
    phone &&
    whatsappUrl(
      phone,
      `Hi ${winner.data?.full_name ?? ""}, you won my auction for "${book.title ?? ""}" on Bookshr with ${formatNaira(book.winning_bid ?? 0)}. Let's arrange the handover.`,
    );
  return (
    <div className={box}>
      <p className="flex items-center gap-2 font-semibold wrap-break-word text-gray-900">
        <Trophy aria-hidden className="size-4 shrink-0 text-accent-700" />
        {winner.isPending ? "Loading the winner…" : `Won by ${name}`}
      </p>
      {winner.isError ? (
        <p className="mt-1 text-gray-500">We couldn&apos;t load the winner&apos;s contact. Refresh to try again.</p>
      ) : chat ? (
        <a
          href={chat}
          target="_blank"
          rel="noopener noreferrer"
          className={buttonClass("whatsapp", "mt-3 hover:bg-green-700")}
        >
          <MessageCircle aria-hidden className="size-4" />
          Message the winner on WhatsApp
        </a>
      ) : (
        !winner.isPending && <p className="mt-1 text-gray-500">The winner hasn&apos;t added a WhatsApp number yet.</p>
      )}
    </div>
  );
}

/** Bidding needs a WhatsApp number: the owner uses it to reach the winner (see AuctionResult). */
function WhatsappRequired() {
  return (
    <div className="mt-5 flex flex-col gap-3 rounded-xl bg-cream-50 p-4 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-sm text-gray-900">
        Add a WhatsApp number to your profile to bid. If you win, the owner contacts you there to arrange payment and
        handover.
      </p>
      <Link href="/profile" className={buttonClass("primary", "shrink-0")}>
        Add WhatsApp number
      </Link>
    </div>
  );
}

export function AuctionPanel({ book, isOwner, userId }: { book: BookListing; isOwner: boolean; userId?: string }) {
  const signedIn = !!userId;
  const { data: profile, isResolving: profileLoading } = useMyProfile();
  const hasWhatsapp = !!profile?.phone_number?.trim();
  const now = useNow();
  const placeBid = usePlaceBid(book.id!);
  const ended = !book.auction_is_live || !book.auction_ends_at || new Date(book.auction_ends_at).getTime() <= now;
  const current = book.highest_bid ?? book.start_bid ?? 0;
  const minBid = book.highest_bid != null ? Math.floor(book.highest_bid) + 1 : Math.ceil(book.start_bid ?? 1);
  const bids = book.bid_count ?? 0;

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!hasWhatsapp) return;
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

      {ended ? (
        book.status === "sold" && book.winner_id ? (
          <AuctionResult book={book} isOwner={isOwner} userId={userId} />
        ) : (
          // No bids came in: the owner can still take it down (books_guard only blocks withdrawing once bids exist).
          isOwner &&
          book.status === "available" &&
          isUnbidExpiredAuction(book, now) && (
            <OwnerActions
              bookId={book.id!}
              note="This auction ended with no bids. Withdraw it, or set a new end time from your profile."
            />
          )
        )
      ) : isOwner ? (
        <OwnerActions
          bookId={book.id!}
          blocked={bids > 0 ? "You can't withdraw an auction after bids have been placed." : undefined}
        />
      ) : !signedIn ? (
        <AuthLink href={`/books/${book.id}`} className={buttonClass("primary", "mt-5 w-full sm:w-auto")}>
          Place bid
        </AuthLink>
      ) : profileLoading ? (
        <div className="mt-5 h-16 animate-pulse rounded-xl bg-gray-100/60" aria-busy="true" aria-label="Loading" />
      ) : !hasWhatsapp ? (
        <WhatsappRequired />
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
