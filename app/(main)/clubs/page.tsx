import type { Metadata } from "next";
import Link from "next/link";
import { buttonClass } from "@/components/ui/button";

export const metadata: Metadata = { title: "Book clubs · Bookshr" };

export default function ClubsPage() {
  return (
    <div className="flex min-h-[min(560px,calc(100svh-9rem))] items-center justify-center px-4 py-12 text-center">
      <div className="w-full max-w-md">
        <div
          role="status"
          aria-label="Coming soon"
          className="relative mx-auto h-14 w-full overflow-hidden rounded-full border-2 border-primary-900 p-1 sm:h-16"
        >
          <div aria-hidden="true" className="h-full w-[60%] rounded-full bg-primary-900" />
          <span className="absolute inset-0 flex items-center justify-center gap-16 text-base font-bold text-primary-900 sm:text-lg">
            <span className="rounded-sm bg-primary-900 px-2 py-0.5 text-cream-50">Coming</span>
            <span className="px-1">soon</span>
          </span>
        </div>
        <h1 className="mt-5 text-sm font-medium tracking-wide text-gray-500 sm:text-base">
          Book clubs are on the way. Stay tuned!
        </h1>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/" className={buttonClass("secondary", "h-10 rounded-full px-5 text-base")}>
            Back home
          </Link>
          <Link href="/books" className={buttonClass("primary", "h-10 rounded-full px-5 text-base")}>
            Browse books
          </Link>
        </div>
      </div>
    </div>
  );
}
