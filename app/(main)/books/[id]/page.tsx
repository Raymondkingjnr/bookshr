import type { Metadata } from "next";
import { Suspense } from "react";
import { BookDetail } from "./book-detail";

export const metadata: Metadata = { title: "Book · Bookshr" };

// Public page: signed-out readers can see the book, countdown and bids; actions send them to sign in.
export default function BookPage() {
  return (
    <Suspense>
      <BookDetail />
    </Suspense>
  );
}
