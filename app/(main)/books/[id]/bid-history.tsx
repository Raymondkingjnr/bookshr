import { LoadError } from "@/features/books/book-grid";
import { useBids } from "@/features/books/hooks";
import { formatDateTime, formatNaira } from "@/lib/format";

export function BidHistory({ bookId }: { bookId: string }) {
  const { data, isPending, isError, refetch } = useBids(bookId);

  return (
    <section aria-labelledby="bids-heading" className="mt-12">
      <div className="mb-8">
        <h2 id="bids-heading" className="text-xl font-bold tracking-tight text-gray-900">
          Bid history
        </h2>
        <p className="mt-1 text-sm text-gray-500">Follow the bidding activity for this book.</p>
      </div>

      {isPending ? (
        <div className="space-y-6" aria-busy="true" aria-label="Loading bids">
          {[1, 2, 3].map((item) => (
            <div key={item} className="flex gap-4">
              <div className="size-2 shrink-0 animate-pulse rounded-full bg-gray-200" />
              <div className="flex-1 space-y-2">
                <div className="h-4 w-32 animate-pulse rounded bg-gray-100" />
                <div className="h-3 w-24 animate-pulse rounded bg-gray-100" />
              </div>
            </div>
          ))}
        </div>
      ) : isError ? (
        <LoadError what="bids" onRetry={refetch} />
      ) : data.length === 0 ? (
        <p className="py-8 text-sm text-gray-500">No bids yet. Be the first.</p>
      ) : (
        <ol className="relative">
          {data.map((bid, i) => (
            <li key={bid.id} className="relative flex gap-5 pb-8 last:pb-0">
              {/* Timeline */}
              <div className="relative flex w-3 shrink-0 justify-center">
                {i !== data.length - 1 && (
                  <span aria-hidden="true" className="absolute top-2 h-full w-px bg-gray-200" />
                )}

                <span
                  className={`relative z-10 mt-1.5 size-2 rounded-full ${i === 0 ? "bg-primary-500" : "bg-gray-300"}`}
                />
              </div>

              {/* Bid details */}
              <div className="flex min-w-0 flex-1 items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="truncate text-sm font-semibold text-gray-900">
                      {bid.bidder?.full_name ?? "A reader"}
                    </h3>

                    {i === 0 && (
                      <span className="rounded-full bg-primary-50 px-2 py-0.5 text-[10px] font-semibold text-primary-600">
                        Highest bid
                      </span>
                    )}
                  </div>

                  <p className="mt-1 text-xs text-gray-500">{formatDateTime(bid.created_at)}</p>
                </div>

                <span className="shrink-0 text-sm font-bold text-gray-900 tabular-nums">{formatNaira(bid.amount)}</span>
              </div>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
