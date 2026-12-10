import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";

export const bookGrid = "grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5";

export function BookSkeletons() {
  return (
    <div className={bookGrid} aria-busy="true" aria-label="Loading books">
      {Array.from({ length: 5 }, (_, i) => (
        <div key={i} className={`rounded-xl bg-white p-3 shadow-sm ${i > 1 ? "hidden sm:block" : ""}`}>
          <div className="aspect-3/4 animate-pulse rounded-md bg-gray-100" />
          <div className="mt-3 h-4 w-1/2 animate-pulse rounded bg-gray-100" />
          <div className="mt-2 h-4 w-3/4 animate-pulse rounded bg-gray-100" />
        </div>
      ))}
    </div>
  );
}

export function LoadError({ what, onRetry }: { what: string; onRetry: () => void }) {
  return (
    <EmptyState
      title={`We couldn't load ${what}`}
      description="Check your connection and try again."
      action={
        <Button variant="outline" onClick={onRetry}>
          Try again
        </Button>
      }
    />
  );
}
