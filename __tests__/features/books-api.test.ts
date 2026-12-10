import { describe, expect, it, vi } from "vitest";

// Records every query-builder call so filters can be asserted without a database.
const calls: [string, unknown[]][] = [];
const builder: Record<string, unknown> = new Proxy(
  {},
  {
    get: (_t, prop: string) =>
      prop === "then"
        ? (resolve: (v: unknown) => void) => resolve({ data: [], error: null })
        : (...args: unknown[]) => {
            calls.push([prop, args]);
            return builder;
          },
  },
);
vi.mock("@/lib/supabase/client", () => ({ createClient: () => builder }));

const { getBooks, BOOKS_PAGE_SIZE } = await import("@/features/books/api");

describe("getBooks", () => {
  it("live auctions in a state, ending soonest, page 2, with a sanitised search", async () => {
    calls.length = 0;
    await getBooks({ type: "auction", state: "Lagos", q: 'a,b)"%' }, 1);
    expect(calls).toContainEqual(["eq", ["auction_is_live", true]]);
    expect(calls).toContainEqual(["order", ["auction_ends_at", { ascending: true }]]);
    expect(calls).toContainEqual(["eq", ["owner_state", "Lagos"]]);
    expect(calls).toContainEqual(["or", ['title.ilike."%a b%",author.ilike."%a b%"']]);
    expect(calls).toContainEqual(["range", [BOOKS_PAGE_SIZE, BOOKS_PAGE_SIZE * 2 - 1]]);
  });

  it("all types: open swaps or live auctions, no search when blank", async () => {
    calls.length = 0;
    await getBooks({ q: "  " });
    expect(calls).toContainEqual(["in", ["status", ["available", "on_exchange"]]]);
    expect(calls).toContainEqual(["or", ["listing_type.eq.exchange,auction_is_live.is.true"]]);
    expect(calls.filter(([m]) => m === "or")).toHaveLength(1);
  });
});
