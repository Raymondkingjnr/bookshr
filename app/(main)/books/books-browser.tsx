"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { MapPin, Search } from "lucide-react";
import { Button, buttonClass } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { AuthLink } from "@/features/auth/auth-link";
import type { BookFilters, ListingType } from "@/features/books/api";
import { BookCard } from "@/features/books/book-card";
import { BookSkeletons, LoadError, bookGrid } from "@/features/books/book-grid";
import { useBooks } from "@/features/books/hooks";
import { useMyProfile } from "@/features/profiles/hooks";
import { Constants, type Database } from "@/types/database.types";

type NigerianState = Database["public"]["Enums"]["nigerian_state"];

const TYPES: { value: ListingType | ""; label: string }[] = [
  { value: "", label: "All" },
  { value: "exchange", label: "Swaps" },
  { value: "auction", label: "Auctions" },
];

// Ignore unknown values in a hand-edited URL instead of sending them to the database.
function readFilters(params: URLSearchParams): BookFilters {
  const type = params.get("type");
  const state = params.get("state");
  return {
    q: params.get("q")?.trim() || undefined,
    type: type === "exchange" || type === "auction" ? type : undefined,
    state: (Constants.public.Enums.nigerian_state as readonly string[]).includes(state ?? "")
      ? (state as NigerianState)
      : undefined,
  };
}

export function BooksBrowser() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const filters = readFilters(params);
  const { user, isResolving } = useMyProfile();
  // State filtering reads owner_state from profiles, which signed-out readers can't see.
  const effective = user ? filters : { ...filters, state: undefined };
  const { data, isPending, isError, refetch, hasNextPage, fetchNextPage, isFetchingNextPage } = useBooks(
    effective,
    !isResolving,
  );
  const books = data?.pages.flat() ?? [];
  const filtered = !!(filters.q || filters.type || effective.state);

  function update(changes: Partial<Record<"q" | "type" | "state", string>>) {
    const next = new URLSearchParams(params);
    for (const [key, value] of Object.entries(changes)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    const query = next.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, {
      scroll: false,
    });
  }

  return (
    <>
      <div className="mt-8 flex flex-col gap-4 rounded-xl p-4 shadow sm:p-5 lg:flex-row lg:items-end">
        <form
          role="search"
          className="flex-1"
          onSubmit={(e) => {
            e.preventDefault();
            update({
              q: String(new FormData(e.currentTarget).get("q") ?? "").trim(),
            });
          }}
        >
          <Input
            key={filters.q ?? ""}
            label="Search by title or author"
            name="q"
            type="search"
            icon={<Search />}
            defaultValue={filters.q}
            placeholder="Search by title or author"
          />
        </form>

        <div role="group" aria-label="Listing type" className="flex gap-2">
          {TYPES.map(({ value, label }) => {
            const active = (filters.type ?? "") === value;
            return (
              <Button
                key={label}
                variant={active ? "primary" : "outline"}
                aria-pressed={active}
                onClick={() => update({ type: value })}
                className="flex-1 lg:flex-none"
              >
                {label}
              </Button>
            );
          })}
        </div>

        <div className="lg:w-56">
          <Select
            label="State"
            icon={<MapPin />}
            value={effective.state ?? ""}
            onChange={(e) => update({ state: e.currentTarget.value })}
            disabled={!user}
          >
            <option value="">{user ? "All states" : "Sign in to filter by state"}</option>
            {Constants.public.Enums.nigerian_state.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </Select>
        </div>
      </div>

      <div className="mt-8">
        {isPending ? (
          <BookSkeletons />
        ) : isError ? (
          <LoadError what="books" onRetry={refetch} />
        ) : books.length === 0 ? (
          <EmptyState
            title={filtered ? "No books match these filters" : "No books listed yet"}
            description={
              filtered ? "Try a different search, type or state." : "Be the first: list a book you've finished."
            }
            action={
              filtered ? (
                <Button variant="outline" onClick={() => router.replace(pathname, { scroll: false })}>
                  Clear filters
                </Button>
              ) : (
                <AuthLink href="/books/new" className={buttonClass("primary")}>
                  List a book
                </AuthLink>
              )
            }
          />
        ) : (
          <>
            <div className={bookGrid}>
              {books.map((book) => (
                <BookCard key={book.id} book={book} />
              ))}
            </div>
            {hasNextPage && (
              <div className="mt-8 flex justify-center">
                <Button variant="outline" loading={isFetchingNextPage} onClick={() => fetchNextPage()}>
                  Load more
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </>
  );
}
