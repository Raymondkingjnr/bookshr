import { useState } from "react";
import { Gavel, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { CoverPicker } from "@/app/(main)/books/new/cover-picker";
import type { BookListing, BookUpdate } from "@/features/books/api";
import { useUpdateBook } from "@/features/books/hooks";
import { futureIso, isUnbidExpiredAuction, restartAuction, toDateTimeLocal } from "@/features/books/rules";

const STATUS_LABELS: Record<NonNullable<BookListing["status"]>, string> = {
  available: "Available",
  on_exchange: "On exchange",
  sold: "Sold",
  withdrawn: "Withdrawn",
};

const FUTURE_ERROR = "Choose a future date and time.";

function FormHeader({ id, title, onClose }: { id: string; title: string; onClose: () => void }) {
  return (
    <div className="mb-1 flex items-center justify-between gap-4">
      <h2 id={id} className="text-lg font-bold">
        {title}
      </h2>

      <button
        aria-label="Close"
        onClick={onClose}
        className="grid h-7 w-7 place-content-center rounded-full border-0 bg-gray-200 p-0"
      >
        <X size={16} strokeWidth={2.9} />
      </button>
    </div>
  );
}

function AuctionEndField({ error, required, onChange }: { error?: string; required?: boolean; onChange: () => void }) {
  return (
    <Input
      label="New auction end"
      name="endsAt"
      type="datetime-local"
      min={toDateTimeLocal(new Date())}
      error={error}
      required={required}
      onChange={onChange}
    />
  );
}

export function EditBookForm({
  book,
  headingId,
  onDone,
}: {
  book: BookListing;
  headingId: string;
  onDone: () => void;
}) {
  const update = useUpdateBook(book.id!);
  const [cover, setCover] = useState<File | null>(null);
  const [endsAtError, setEndsAtError] = useState<string>();
  const withdrawn = book.status === "withdrawn";
  const canRestart = isUnbidExpiredAuction(book);

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const text = (name: string) => String(form.get(name) ?? "").trim();

    let changes: BookUpdate = {
      title: text("title"),
      author: text("author"),
      description: text("description") || null,
    };
    const relisting = withdrawn && text("status") === "available";
    if (relisting) changes.status = "available";

    if (canRestart) {
      const endsAt = futureIso(text("endsAt"));
      // Relisting an ended auction without a new end time would put it back up already closed.
      if (text("endsAt") && !endsAt) return setEndsAtError(FUTURE_ERROR);
      if (relisting && !endsAt) return setEndsAtError("Set a new end time to relist this auction.");
      if (endsAt) changes = { ...changes, ...restartAuction(endsAt) };
    }

    update.mutate({ ...changes, cover }, { onSuccess: onDone });
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4 p-6">
      <FormHeader id={headingId} title="Update book" onClose={onDone} />

      {withdrawn ? (
        <div className="flex flex-col gap-1.5">
          <Select label="Status" name="status" defaultValue="withdrawn">
            <option value="withdrawn">Withdrawn</option>
            <option value="available">Available</option>
          </Select>
          <p className="text-xs text-gray-500">Set it to Available to list this book again.</p>
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-cream-50 px-3 py-2.5 text-sm">
          <span className="text-gray-500">
            Status: <span className="font-medium text-gray-900">{book.status ? STATUS_LABELS[book.status] : "—"}</span>
          </span>
          <span className="text-xs text-gray-500">
            {book.status === "on_exchange"
              ? "Use “Mark as returned” on the card once the swap is over."
              : "Only withdrawn books can change status."}
          </span>
        </div>
      )}

      <Input label="Book title" name="title" maxLength={300} defaultValue={book.title ?? ""} required />
      <Input label="Author" name="author" maxLength={200} defaultValue={book.author ?? ""} required />
      <Textarea
        label="Description"
        name="description"
        maxLength={2000}
        rows={4}
        defaultValue={book.description ?? ""}
        placeholder="Edition, condition, or anything special about this copy..."
      />
      <CoverPicker file={cover} onChange={setCover} currentUrl={book.cover_url} />

      {canRestart && (
        <div className="rounded-xl bg-accent-100/50 p-4">
          <p className="mb-3 flex items-center gap-2 text-sm font-semibold text-accent-700">
            <Gavel aria-hidden className="size-4" />
            This auction ended with no bids
          </p>
          <AuctionEndField error={endsAtError} onChange={() => setEndsAtError(undefined)} />
          <p className="mt-2 text-xs text-gray-500">Pick a new end time to restart the auction.</p>
        </div>
      )}

      <div className="mt-2 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Button variant="outline" onClick={onDone}>
          Cancel
        </Button>
        <Button type="submit" loading={update.isPending}>
          Save changes
        </Button>
      </div>
    </form>
  );
}

export function RestartAuctionForm({
  book,
  headingId,
  onDone,
}: {
  book: BookListing;
  headingId: string;
  onDone: () => void;
}) {
  const update = useUpdateBook(book.id!, "Auction restarted");
  const [endsAtError, setEndsAtError] = useState<string>();

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const endsAt = futureIso(String(new FormData(e.currentTarget).get("endsAt") ?? ""));
    if (!endsAt) return setEndsAtError(FUTURE_ERROR);
    update.mutate(restartAuction(endsAt), { onSuccess: onDone });
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4 p-6">
      <FormHeader id={headingId} title="Restart auction" onClose={onDone} />
      <p className="text-sm text-gray-500">
        No one bid on <span className="font-medium text-gray-900">{book.title ?? "this book"}</span> before it ended.
        Choose a new end time and it goes live again with the same starting bid.
      </p>
      {book.status === "withdrawn" && (
        <p className="rounded-lg bg-cream-50 px-3 py-2 text-xs text-gray-500">
          This listing is withdrawn. Use Update to set it back to Available so readers can see it.
        </p>
      )}
      <AuctionEndField error={endsAtError} required onChange={() => setEndsAtError(undefined)} />
      <div className="mt-2 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Button variant="outline" onClick={onDone}>
          Cancel
        </Button>
        <Button type="submit" loading={update.isPending}>
          Restart auction
        </Button>
      </div>
    </form>
  );
}
