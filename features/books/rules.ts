import type { BookListing, BookUpdate } from "./api";

type Status = BookListing["status"];

/** Only withdrawn listings can be deleted. */
export const canDeleteBook = (status: Status) => status === "withdrawn";

/** An auction whose end time has passed without a single bid and no winner: the owner may set a new end time. */
export function isUnbidExpiredAuction(book: BookListing, now = Date.now()) {
  return (
    book.listing_type === "auction" &&
    !!book.auction_ends_at &&
    new Date(book.auction_ends_at).getTime() <= now &&
    (book.bid_count ?? 0) === 0 &&
    !book.winner_id
  );
}

/**
 * Changes that restart an auction. Only the end time is sent: the books_guard trigger rejects any client change to
 * auction_closed_at ("Auction results are set automatically") and clears it itself when the end time moves forward.
 */
export const restartAuction = (endsAt: string): BookUpdate => ({ auction_ends_at: endsAt });

/** ISO timestamp →the "YYYY-MM-DDTHH:mm" local value a datetime-local input expects. */
export function toDateTimeLocal(date: Date) {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

/** Parses a datetime-local value; returns the ISO string, or undefined when it's empty, invalid or not in the future. */
export function futureIso(value: string, now = Date.now()) {
  if (!value) return undefined;
  const date = new Date(value);
  if (Number.isNaN(date.getTime()) || date.getTime() <= now) return undefined;
  return date.toISOString();
}
