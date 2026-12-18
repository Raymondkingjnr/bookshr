import { useState } from "react";
import Link from "next/link";
import { CalendarClock, Pencil, Trash2 } from "lucide-react";
import { Button, buttonClass } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import type { BookListing } from "@/features/books/api";
import { useDeleteBook } from "@/features/books/hooks";
import { ActiveSwap } from "@/features/exchanges/active-swap";
import { canDeleteBook, isUnbidExpiredAuction } from "@/features/books/rules";
import { EditBookForm, RestartAuctionForm } from "./edit-book-form";

type Open = "update" | "delete" | "restart" | null;

function DeleteBookContent({ book, headingId, onDone }: { book: BookListing; headingId: string; onDone: () => void }) {
  const remove = useDeleteBook(book.id!);
  const title = book.title ?? "this book";

  if (!canDeleteBook(book.status)) {
    const sold = book.status === "sold";
    return (
      <div className="flex flex-col gap-3 p-6">
        <h2 id={headingId} className="text-lg font-bold">
          {sold ? "Sold books can't be deleted" : "Withdraw it first"}
        </h2>
        <p className="text-sm text-gray-500">
          {sold ? (
            <>
              <span className="font-medium text-gray-900">{title}</span> stays on your profile as a record of the sale.
            </>
          ) : (
            <>
              Only withdrawn books can be deleted. Withdraw <span className="font-medium text-gray-900">{title}</span>{" "}
              from its listing page, then come back to delete it.
            </>
          )}
        </p>
        <div className="mt-3 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button variant="outline" onClick={onDone}>
            Close
          </Button>
          {!sold && (
            <Link href={`/books/${book.id}`} className={buttonClass("primary")}>
              Go to listing
            </Link>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3 p-6">
      <span aria-hidden className="flex size-11 items-center justify-center rounded-full bg-red-100 text-red-600">
        <Trash2 className="size-5" />
      </span>
      <h2 id={headingId} className="text-lg font-bold">
        Delete this book?
      </h2>
      <p className="text-sm text-gray-500">
        <span className="font-medium text-gray-900">{title}</span> will be removed from your profile for good. This
        can&apos;t be undone.
      </p>
      <div className="mt-3 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Button variant="outline" onClick={onDone}>
          Cancel
        </Button>
        <Button
          variant="danger"
          loading={remove.isPending}
          onClick={() => remove.mutate(undefined, { onSuccess: onDone })}
        >
          Delete book
        </Button>
      </div>
    </div>
  );
}

/** Owner controls under a book card on the profile: update, delete, and restarting an auction that ended unbid. */
export function BookActions({ book }: { book: BookListing }) {
  const [open, setOpen] = useState<Open>(null);
  const close = () => setOpen(null);
  const id = book.id!;
  const title = book.title ?? "Untitled";
  const ended = isUnbidExpiredAuction(book);

  return (
    <div className="flex flex-col gap-2">
      {book.status === "on_exchange" && <ActiveSwap bookId={id} compact />}
      {ended && (
        <div className="flex flex-col gap-2 rounded-lg bg-accent-100/50 p-2.5">
          <p className="flex items-center gap-1.5 text-xs font-medium text-accent-700">
            <CalendarClock aria-hidden className="size-3.5 shrink-0" />
            Ended with no bids
          </p>
          <Button
            variant="outline"
            aria-label={`Set a new end time for ${title}`}
            onClick={() => setOpen("restart")}
            className="h-8 w-full"
          >
            Set new end time
          </Button>
        </div>
      )}

      <div className="flex flex-col gap-2 sm:flex-row">
        <Button
          variant="outline"
          aria-label={`Update ${title}`}
          onClick={() => setOpen("update")}
          className="w-full sm:flex-1"
        >
          <Pencil aria-hidden className="size-3.5" />
          Update
        </Button>
        <Button
          variant="secondary"
          aria-label={`Delete ${title}`}
          onClick={() => setOpen("delete")}
          className="w-full sm:flex-1"
        >
          <Trash2 aria-hidden className="size-3.5" />
          Delete
        </Button>
      </div>

      <Dialog open={open === "update"} onClose={close} labelledBy={`${id}-update-heading`} className="max-w-lg">
        <EditBookForm book={book} headingId={`${id}-update-heading`} onDone={close} />
      </Dialog>
      <Dialog open={open === "restart"} onClose={close} labelledBy={`${id}-restart-heading`}>
        <RestartAuctionForm book={book} headingId={`${id}-restart-heading`} onDone={close} />
      </Dialog>
      <Dialog open={open === "delete"} onClose={close} labelledBy={`${id}-delete-heading`}>
        <DeleteBookContent book={book} headingId={`${id}-delete-heading`} onDone={close} />
      </Dialog>
    </div>
  );
}
