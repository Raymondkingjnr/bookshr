import Link from "next/link";
import { Plus } from "lucide-react";
import { buttonClass } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { BookCard } from "@/features/books/book-card";
import { BookSkeletons, LoadError } from "@/features/books/book-grid";
import { useMyBooks } from "@/features/books/hooks";
import { BookActions } from "./book-actions";

export function BookStats({ userId }: { userId: string }) {
  const { data } = useMyBooks(userId);
  if (!data) return null;
  const active = data.filter((b) => b.status !== "withdrawn" && b.status !== "sold").length;
  return (
    <p className="mt-5 text-sm text-gray-900">
      {data.length} {data.length === 1 ? "book" : "books"} listed · {active} active
    </p>
  );
}

const STATUS_BADGE = { on_exchange: "On exchange", withdrawn: "Withdrawn", sold: "Sold" } as const;

export function MyBooks({ userId }: { userId: string }) {
  const { data, isPending, isError, refetch } = useMyBooks(userId);

  return (
    <section
      aria-labelledby="my-books-heading"
      className="mt-12 border-t-(length:--border-width-default) border-gray-100 pt-8"
    >
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h2 id="my-books-heading" className="text-xl font-bold tracking-tight text-gray-900">
          Your books
        </h2>
        <Link href="/books/new" className={buttonClass("outline")}>
          <Plus aria-hidden className="size-4" />
          Add book
        </Link>
      </div>

      {isPending ? (
        <BookSkeletons />
      ) : isError ? (
        <LoadError what="your books" onRetry={refetch} />
      ) : data.length === 0 ? (
        <EmptyState
          title="Your bookshelf is waiting"
          description="List a book you've finished reading and give someone else the chance to enjoy it."
          action={
            <Link href="/books/new" className={buttonClass("primary")}>
              <Plus aria-hidden className="size-4" />
              List your first book
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4">
          {data.map((book) => (
            <div key={book.id} className="flex flex-col gap-2">
              <div className="relative flex-1 [&>a]:h-full">
                <BookCard book={book} />
                {book.status && book.status !== "available" && (
                  <span className="pointer-events-none absolute top-3 left-3 rounded-full bg-gray-900/85 px-2.5 py-1 text-[10px] font-semibold text-white">
                    {STATUS_BADGE[book.status]}
                  </span>
                )}
              </div>
              <BookActions book={book} />
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
