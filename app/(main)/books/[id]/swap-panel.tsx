import Link from "next/link";
import { Button, buttonClass } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { AuthLink } from "@/features/auth/auth-link";
import type { BookListing } from "@/features/books/api";
import { LoadError } from "@/features/books/book-grid";
import { useMyBooks } from "@/features/books/hooks";
import { ActiveSwap } from "@/features/exchanges/active-swap";
import { useCancelSwap, useMyPendingRequest, useRequestSwap } from "@/features/exchanges/hooks";
import { OwnerActions } from "./owner-actions";

export function SwapPanel({ book, isOwner, userId }: { book: BookListing; isOwner: boolean; userId?: string }) {
  const maxDays = book.exchange_period_days ?? 365;
  const terms = (
    <p className="text-sm text-gray-500">
      Borrow for up to <span className="font-medium text-gray-900">{maxDays} days</span> in exchange for one of your
      books.
    </p>
  );

  if (book.status === "on_exchange") {
    const note = (
      <p className="mt-3 text-sm font-medium text-gray-900">
        {isOwner ? "Your book is on exchange." : "This book is currently on exchange. Check back later."}
      </p>
    );
    return (
      <div>
        {terms}
        {/* The swap's two parties get the due date and "Mark as returned"; RLS hides the swap from everyone else. */}
        {userId ? <ActiveSwap bookId={book.id!} fallback={note} /> : note}
      </div>
    );
  }
  if (isOwner)
    return (
      <div>
        {terms}
        <OwnerActions bookId={book.id!} />
      </div>
    );
  if (!userId) {
    return (
      <div>
        {terms}
        <AuthLink href={`/books/${book.id}`} className={buttonClass("primary", "mt-5 w-full sm:w-auto")}>
          Request swap
        </AuthLink>
      </div>
    );
  }
  return (
    <div>
      {terms}
      <SwapRequest book={book} userId={userId} maxDays={maxDays} />
    </div>
  );
}

function SwapRequest({ book, userId, maxDays }: { book: BookListing; userId: string; maxDays: number }) {
  const pending = useMyPendingRequest(book.id!, userId);
  const myBooks = useMyBooks(userId);
  const requestSwap = useRequestSwap();
  const cancelSwap = useCancelSwap();
  // The trigger only accepts your own swap listings that are available right now.
  const offerable = (myBooks.data ?? []).filter((b) => b.listing_type === "exchange" && b.status === "available");

  if (pending.isPending || myBooks.isPending)
    return <div className="mt-5 h-24 animate-pulse rounded-md bg-gray-100/60" aria-busy="true" aria-label="Loading" />;
  if (pending.isError || myBooks.isError) {
    return (
      <div className="mt-5">
        <LoadError
          what="your swap details"
          onRetry={() => {
            pending.refetch();
            myBooks.refetch();
          }}
        />
      </div>
    );
  }

  if (pending.data) {
    return (
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-y-(length:--border-width-default) border-gray-200 py-5">
        <p className="text-sm text-gray-900">
          Request sent for {pending.data.period_days} days. The owner will accept or decline it.
        </p>
        <Button variant="outline" loading={cancelSwap.isPending} onClick={() => cancelSwap.mutate(pending.data!.id)}>
          Cancel request
        </Button>
      </div>
    );
  }

  if (offerable.length === 0) {
    return (
      <div className="mt-5 border-y-(length:--border-width-default) border-gray-200 py-5">
        <p className="text-sm text-gray-900">
          To request a swap, offer one of your own books. List a book for swapping first.
        </p>
        <Link href="/books/new" className={buttonClass("primary", "mt-3")}>
          List a book
        </Link>
      </div>
    );
  }

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    requestSwap.mutate({
      requestedBookId: book.id!,
      ownerId: book.owner_id!,
      offeredBookId: String(form.get("offeredBookId")),
      periodDays: Number(form.get("periodDays")),
      message: String(form.get("message") ?? ""),
    });
  }

  return (
    <form onSubmit={onSubmit} className="mt-5 flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_10rem]">
        <Select label="Book you'll offer" name="offeredBookId" defaultValue="" required>
          <option value="" disabled>
            Choose one of your books
          </option>
          {offerable.map((b) => (
            <option key={b.id} value={b.id!}>
              {b.title}
            </option>
          ))}
        </Select>
        <Input
          label="Days"
          name="periodDays"
          type="number"
          inputMode="numeric"
          min={1}
          max={maxDays}
          step={1}
          defaultValue={maxDays}
          required
        />
      </div>
      <Textarea
        label="Message to the owner"
        name="message"
        maxLength={1000}
        rows={3}
        placeholder="Where and when could you meet?"
      />
      <Button type="submit" loading={requestSwap.isPending} className="sm:self-start">
        Request swap
      </Button>
    </form>
  );
}
