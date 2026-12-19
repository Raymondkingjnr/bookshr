import { MapPin, UserRound } from "lucide-react";
import { buttonClass } from "@/components/ui/button";
import { AuthLink } from "@/features/auth/auth-link";
import type { BookListing } from "@/features/books/api";
import { useOwnerLocation } from "@/features/books/book-card";
import { useProfile } from "@/features/profiles/hooks";
import { whatsappUrl } from "@/lib/format";
import { WhatsappIconGreen } from "@/asset/icons/whatsapp";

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

export function Lister({ book, userId }: { book: BookListing; userId?: string }) {
  const location = useOwnerLocation(book.owner_state);
  const isOwner = userId === book.owner_id;
  const owner = useProfile(userId && !isOwner ? book.owner_id! : undefined);
  const phone = owner.data?.phone_number;
  const chat = phone && whatsappUrl(phone, `Hi, I'm interested in your book "${book.title ?? ""}" on Bookshr.`);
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
      {!userId ? (
        <AuthLink href={`/books/${book.id}`} className={buttonClass("whatsapp", "mt-4")}>
          <WhatsappIconGreen />
          Sign in to chat on WhatsApp
        </AuthLink>
      ) : (
        chat && (
          <a
            href={chat}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonClass("whatsapp", "mt-4 hover:bg-green-700")}
          >
            <WhatsappIconGreen />
            Chat with owner on WhatsApp
          </a>
        )
      )}
    </section>
  );
}
