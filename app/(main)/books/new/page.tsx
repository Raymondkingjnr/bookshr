import type { Metadata } from "next";
import { AddBookForm } from "./add-book-form";

export const metadata: Metadata = { title: "List a book · Bookshr" };

// Signed-out visitors are redirected to /login by the proxy (PROTECTED_PREFIXES).
export default function AddBookPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6 sm:py-14">
      <h1 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">List a book</h1>
      <p className="mt-1 mb-8 text-sm text-gray-500 sm:text-base">
        Share a book you&apos;ve finished. Swap it with a reader nearby or auction it off.
      </p>
      <AddBookForm />
    </div>
  );
}
