import { beforeEach, describe, expect, it, vi } from "vitest";

// Records every query-builder call so filters can be asserted without a database.
const calls: [string, unknown[]][] = [];
let result: { data: unknown; error: unknown } = { data: [], error: null };
const builder: Record<string, unknown> = new Proxy(
  {},
  {
    get: (_t, prop: string) =>
      prop === "then"
        ? (resolve: (v: unknown) => void) => resolve(result)
        : (...args: unknown[]) => {
            calls.push([prop, args]);
            return builder;
          },
  },
);
vi.mock("@/lib/supabase/client", () => ({ createClient: () => builder }));

const { getBooks, updateBook, deleteBook, BOOKS_PAGE_SIZE } = await import("@/features/books/api");

beforeEach(() => {
  calls.length = 0;
  result = { data: [], error: null };
});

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

describe("updateBook", () => {
  it("only lets status change while the book is withdrawn", async () => {
    result = { data: [{ id: "b1" }], error: null };
    await updateBook("b1", { status: "available", title: "New" });
    expect(calls).toContainEqual(["update", [{ status: "available", title: "New" }]]);
    expect(calls).toContainEqual(["eq", ["id", "b1"]]);
    expect(calls).toContainEqual(["eq", ["status", "withdrawn"]]);
  });

  it("doesn't filter on status for a details-only edit", async () => {
    result = { data: [{ id: "b1" }], error: null };
    await updateBook("b1", { title: "New" });
    expect(calls).not.toContainEqual(["eq", ["status", "withdrawn"]]);
  });

  it("throws when no row was updated", async () => {
    await expect(updateBook("b1", { title: "New" })).rejects.toThrow("couldn't be updated");
  });
});

describe("deleteBook", () => {
  it("deletes only a withdrawn book", async () => {
    result = { data: [{ id: "b1" }], error: null };
    await deleteBook("b1");
    expect(calls).toContainEqual(["delete", []]);
    expect(calls).toContainEqual(["eq", ["status", "withdrawn"]]);
  });

  it("throws when the book isn't withdrawn (no row deleted)", async () => {
    await expect(deleteBook("b1")).rejects.toThrow("Only withdrawn books can be deleted.");
  });

  it("explains a foreign-key failure in plain words", async () => {
    result = { data: null, error: { code: "23503", message: "violates foreign key constraint" } };
    await expect(deleteBook("b1")).rejects.toThrow("swap or bid history");
  });
});
