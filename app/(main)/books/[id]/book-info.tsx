import { MapPin, UserRound } from "lucide-react";
import type { BookListing } from "@/features/books/api";
import { useOwnerLocation } from "@/features/books/book-card";

const badge = "rounded-full px-2.5 py-0.5 text-xs font-medium";

export function StatusBadges({ book }: { book: BookListing }) {
  return (
    <div className="flex flex-wrap gap-2">
      {book.listing_type === "auction" ? (
        <span className={`${badge} bg-accent-100 text-accent-700`}>Auction</span>
      ) : (
        <span className={`${badge} bg-primary-50 text-primary-600`}>Swap</span>
      )}
      {book.status === "on_exchange" && <span className={`${badge} bg-cream-100 text-gray-900`}>On exchange</span>}
      {book.status === "sold" && <span className={`${badge} bg-gray-100 text-gray-900`}>Sold</span>}
      {book.status === "withdrawn" && <span className={`${badge} bg-gray-100 text-gray-500`}>Withdrawn</span>}
    </div>
  );
}

export function Lister({ book }: { book: BookListing }) {
  const location = useOwnerLocation(book.owner_state);
  return (
    <section aria-labelledby="lister-heading" className="border-t-(length:--border-width-default) border-gray-100 pt-6">
      <h2 id="lister-heading" className="text-base font-bold text-gray-900">
        Listed by
      </h2>
      <div className="mt-3 flex flex-col gap-1.5 text-sm">
        <span className="flex items-center gap-2 text-gray-900">
          <UserRound aria-hidden className="size-4 text-gray-500" />
          {book.owner_name ?? "Sign in to see who listed this"}
        </span>
        <span className="flex items-center gap-2 text-gray-500">
          <MapPin aria-hidden className="size-4" />
          {location}
        </span>
      </div>
    </section>
  );
}
