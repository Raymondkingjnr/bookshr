import type { Metadata } from "next";
import { Suspense } from "react";
import { BooksBrowser } from "./books-browser";

export const metadata: Metadata = { title: "Browse books · Bookshr" };

export default function BooksPage() {
  return (
    <div className="mx-auto max-w-[1800px] px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <h1 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">Browse books</h1>
      <p className="mt-1 text-sm text-gray-500 sm:text-base">
        Borrow a book with a swap, or bid on one before its auction ends.
      </p>
      {/* useSearchParams needs a Suspense boundary */}
      <Suspense>
        <BooksBrowser />
      </Suspense>
    </div>
  );
}
