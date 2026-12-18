"use client";

import Link from "next/link";
import { MapPin } from "lucide-react";
import { useMyProfile } from "@/features/profiles/hooks";
import { formatNaira, timeLeft } from "@/lib/format";
import type { BookListing } from "./api";
import { BookCover } from "./book-cover";

const badge = "rounded-full px-2 py-0.5 text-xs font-medium";

/** owner_state is the book's own state, falling back to the owner's profile state (visible only to signed-in readers). */
export function useOwnerLocation(ownerState: string | null) {
  const { user, data: me } = useMyProfile();
  if (ownerState) return ownerState;
  if (!user) return "Sign in to see location";
  return me && !me.state ? "Add your state to see location" : "Location not added";
}

function AuctionTime({ endsAt }: { endsAt: string }) {
  const left = timeLeft(endsAt);
  if (left === "Ended") return <span className="text-xs text-gray-500">Auction ended</span>;
  return <span className="text-xs font-medium text-accent-700">Ends in {left}</span>;
}

function ListingMeta({ book }: { book: BookListing }) {
  if (book.listing_type === "auction") {
    return (
      <>
        <span className={`${badge} bg-accent-100 text-accent-700`}>Auction</span>
        {book.auction_ends_at && <AuctionTime endsAt={book.auction_ends_at} />}
      </>
    );
  }
  if (book.status === "on_exchange") {
    return <span className={`${badge} bg-cream-100 text-gray-900`}>On exchange</span>;
  }
  return (
    <>
      <span className={`${badge} bg-primary-50 text-primary-600`}>Swap</span>
      {book.exchange_period_days && (
        <span className="text-xs text-gray-500">Up to {book.exchange_period_days} days</span>
      )}
    </>
  );
}

export function BookCard({ book }: { book: BookListing }) {
  // View columns are nullable in the generated types, but these always exist for a real row.
  const id = book.id!;
  const title = book.title ?? "Untitled";
  const price = book.highest_bid ?? book.start_bid;
  const location = useOwnerLocation(book.owner_state);

  return (
    <Link
      href={`/books/${id}`}
      className="group flex flex-col rounded-xl border-(length:--border-width-default) border-gray-100 bg-white p-3 shadow-sm transition-shadow hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500"
    >
      <BookCover id={id} title={title} author={book.author} coverUrl={book.cover_url} />
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <ListingMeta book={book} />
      </div>
      <h3 className="mt-2 line-clamp-2 text-sm font-medium text-gray-900">{title}</h3>
      {book.author && <p className="mt-0.5 line-clamp-1 text-xs text-gray-500">{book.author}</p>}
      <div className="mt-auto flex items-center justify-between gap-2 pt-3 text-[11px] text-gray-500">
        <span className="flex min-w-0 items-center gap-1">
          <MapPin aria-hidden className="size-3.5 shrink-0" />
          <span className="truncate">{location}</span>
        </span>
        {book.listing_type === "auction" && price != null && (
          <span className="shrink-0 text-sm font-bold text-gray-900">{formatNaira(price)}</span>
        )}
      </div>
    </Link>
  );
}
