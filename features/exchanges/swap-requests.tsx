import { LoadError } from "@/features/books/book-grid";
import type { BookRequest } from "./api";
import { useBookRequests } from "./hooks";
import { RequestCard } from "./request-card";

/** Owner-only: incoming swap requests for one of their books. Render it only for the owner; RLS enforces it too. */
export function SwapRequests({ bookId, ownerId }: { bookId: string; ownerId: string }) {
  const { data, isPending, isError, refetch } = useBookRequests(bookId, ownerId);
  const pending = data?.filter((r) => r.status === "pending") ?? [];
  const past = data?.filter((r) => r.status !== "pending") ?? [];

  return (
    <section
      aria-labelledby="requests-heading"
      className="mt-12 border-t-(length:--border-width-default) border-gray-100 pt-8"
    >
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <h2 id="requests-heading" className="text-xl font-bold tracking-tight text-gray-900">
          Swap requests
        </h2>
        {pending.length > 0 && (
          <span className="rounded-full bg-primary-600 px-2.5 py-0.5 text-xs font-semibold text-white">
            {pending.length} pending
          </span>
        )}
        <p className="w-full text-sm text-gray-500">Only you can see the requests readers send for this book.</p>
      </div>

      {isPending ? (
        <div className="space-y-4" aria-busy="true" aria-label="Loading swap requests">
          {[1, 2].map((i) => (
            <div key={i} className="h-36 animate-pulse rounded-xl bg-gray-100" />
          ))}
        </div>
      ) : isError ? (
        <LoadError what="swap requests" onRetry={refetch} />
      ) : data.length === 0 ? (
        <p className="rounded-xl bg-gray-100/60 px-5 py-8 text-center text-sm text-gray-500">
          No swap requests yet. When a reader offers one of their books, it shows up here.
        </p>
      ) : (
        <div className="space-y-8">
          <RequestGroup title="Pending" empty="No pending requests." requests={pending}>
            {pending.length > 1 && (
              <p className="mb-3 text-xs text-gray-500">Accepting one request rejects the others automatically.</p>
            )}
          </RequestGroup>
          {past.length > 0 && <RequestGroup title="Past requests" requests={past} />}
        </div>
      )}
    </section>
  );
}

function RequestGroup({
  title,
  empty,
  requests,
  children,
}: {
  title: string;
  empty?: string;
  requests: BookRequest[];
  children?: React.ReactNode;
}) {
  return (
    <div>
      <h3 className="mb-3 text-sm font-semibold text-gray-900">{title}</h3>
      {children}
      {requests.length === 0 ? (
        <p className="text-sm text-gray-500">{empty}</p>
      ) : (
        <ul className="space-y-4">
          {requests.map((r) => (
            <RequestCard key={r.id} request={r} />
          ))}
        </ul>
      )}
    </div>
  );
}
