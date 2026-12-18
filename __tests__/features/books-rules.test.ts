import { describe, expect, it } from "vitest";
import type { BookListing } from "@/features/books/api";
import { canDeleteBook, futureIso, isUnbidExpiredAuction, restartAuction } from "@/features/books/rules";

const NOW = new Date("2026-12-18T09:00:00Z").getTime();
const auction = (overrides: Partial<BookListing> = {}) =>
  ({
    listing_type: "auction",
    auction_ends_at: "2026-12-17T09:00:00Z",
    auction_closed_at: null,
    bid_count: 0,
    winner_id: null,
    ...overrides,
  }) as BookListing;

describe("book rules", () => {
  it("only withdrawn books can be deleted", () => {
    expect(canDeleteBook("withdrawn")).toBe(true);
    expect(canDeleteBook("available")).toBe(false);
    expect(canDeleteBook("on_exchange")).toBe(false);
    expect(canDeleteBook("sold")).toBe(false);
  });

  it("spots auctions that ended without bids", () => {
    expect(isUnbidExpiredAuction(auction(), NOW)).toBe(true);
    expect(isUnbidExpiredAuction(auction({ auction_ends_at: "2026-12-19T09:00:00Z" }), NOW)).toBe(false);
    expect(isUnbidExpiredAuction(auction({ bid_count: 1 }), NOW)).toBe(false);
    expect(isUnbidExpiredAuction(auction({ winner_id: "u2" }), NOW)).toBe(false);
    expect(isUnbidExpiredAuction(auction({ listing_type: "exchange" }), NOW)).toBe(false);
  });

  it("accepts only future end times", () => {
    expect(futureIso("", NOW)).toBeUndefined();
    expect(futureIso("not a date", NOW)).toBeUndefined();
    expect(futureIso("2020-01-01T10:00", NOW)).toBeUndefined();
    expect(futureIso("2099-01-01T10:00", NOW)).toBe(new Date("2099-01-01T10:00").toISOString());
  });

  it("restarts an auction by sending only the new end time (the DB guard reopens it)", () => {
    expect(restartAuction("x")).toEqual({ auction_ends_at: "x" });
  });
});
