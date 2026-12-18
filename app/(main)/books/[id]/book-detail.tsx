"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { buttonClass } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { BookCover } from "@/features/books/book-cover";
import { LoadError } from "@/features/books/book-grid";
import { useBook } from "@/features/books/hooks";
import { SwapRequests } from "@/features/exchanges/swap-requests";
import { useMyProfile } from "@/features/profiles/hooks";
import { AuctionPanel } from "./auction-panel";
import { BidHistory } from "./bid-history";
import { Lister, StatusBadges } from "./book-info";
import { SwapPanel } from "./swap-panel";

export function BookDetail() {
  const { id } = useParams<{ id: string }>();
  const { data: book, isPending, isError, refetch } = useBook(id);
  const { user } = useMyProfile();

  if (isPending) {
    return (
      <div
        className="mx-auto grid max-w-6xl gap-10 px-4 py-10 sm:px-6 lg:grid-cols-[minmax(0,2fr)_3fr] lg:px-8"
        aria-busy="true"
        aria-label="Loading book"
      >
        <div className="aspect-3/4 w-full max-w-sm animate-pulse rounded-md bg-gray-100" />
        <div className="space-y-4">
          <div className="h-8 w-2/3 animate-pulse rounded bg-gray-100" />
          <div className="h-4 w-1/3 animate-pulse rounded bg-gray-100" />
          <div className="h-40 animate-pulse rounded-xl bg-gray-100" />
        </div>
      </div>
    );
  }
  if (isError)
    return (
      <div className="py-14">
        <LoadError what="this book" onRetry={refetch} />
      </div>
    );
  if (!book) {
    return (
      <div className="py-14">
        <EmptyState
          title="Book not found"
          description="It may have been removed, or the link is wrong."
          action={
            <Link href="/books" className={buttonClass("primary")}>
              Browse books
            </Link>
          }
        />
      </div>
    );
  }

  const isOwner = !!user && user.id === book.owner_id;
  const title = book.title ?? "Untitled";

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <Link
        href="/books"
        className="inline-flex items-center gap-1 text-sm font-medium text-gray-500 hover:text-gray-900"
      >
        <ArrowLeft aria-hidden className="size-4" /> All books
      </Link>

      <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,2fr)_3fr] lg:gap-12">
        <div className="mx-auto w-full max-w-xs sm:max-w-sm lg:mx-0">
          <BookCover id={book.id!} title={title} author={book.author} coverUrl={book.cover_url} />
        </div>

        <div className="flex flex-col gap-6">
          <div>
            <StatusBadges book={book} />
            <h1 className="mt-3 text-3xl font-bold tracking-tight text-gray-900">{title}</h1>
            {book.author && <p className="mt-1 text-base text-gray-500">by {book.author}</p>}
          </div>

          {book.status === "withdrawn" ? (
            <p className="text-sm text-gray-500">This listing has been withdrawn by its owner.</p>
          ) : book.listing_type === "auction" ? (
            <AuctionPanel book={book} isOwner={isOwner} userId={user?.id} />
          ) : (
            <SwapPanel book={book} isOwner={isOwner} userId={user?.id} />
          )}

          {book.description && (
            <section aria-labelledby="about-heading">
              <h2 id="about-heading" className="text-base font-bold text-gray-900">
                About this copy
              </h2>
              <p className="mt-2 text-sm leading-6 whitespace-pre-line text-gray-900">{book.description}</p>
            </section>
          )}

          <Lister book={book} userId={user?.id} />
        </div>
      </div>

      {book.listing_type === "auction" && <BidHistory bookId={book.id!} />}
      {isOwner && book.listing_type === "exchange" && <SwapRequests bookId={book.id!} ownerId={user.id} />}
    </div>
  );
}
