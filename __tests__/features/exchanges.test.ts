import { beforeEach, describe, expect, it, vi } from "vitest";
import { isSwapOverdue } from "@/features/exchanges/rules";

const calls: [string, unknown[]][] = [];
let result: { data: unknown; error: unknown } = { data: null, error: null };
const builder: Record<string, unknown> = new Proxy(
  {},
  {
    get: (_, prop: string) =>
      prop === "then"
        ? (resolve: (v: unknown) => void) => resolve(result)
        : (...args: unknown[]) => {
            calls.push([prop, args]);
            return builder;
          },
  },
);
const rpc = vi.fn();
vi.mock("@/lib/supabase/client", () => ({
  createClient: () => ({ from: () => builder, rpc }),
}));

const { getActiveSwap, completeSwap } = await import("@/features/exchanges/api");

beforeEach(() => {
  calls.length = 0;
  result = { data: null, error: null };
  rpc.mockReset();
});

describe("getActiveSwap", () => {
  it("finds the accepted swap whether the book was requested or offered", async () => {
    result = { data: { id: "ex1", due_at: null }, error: null };
    await expect(getActiveSwap("b1")).resolves.toEqual({ id: "ex1", due_at: null });
    expect(calls).toContainEqual(["eq", ["status", "accepted"]]);
    expect(calls).toContainEqual(["or", ["requested_book_id.eq.b1,offered_book_id.eq.b1"]]);
  });

  it("throws on error", async () => {
    result = { data: null, error: new Error("boom") };
    await expect(getActiveSwap("b1")).rejects.toThrow("boom");
  });
});

describe("completeSwap", () => {
  it("calls complete_exchange", async () => {
    rpc.mockResolvedValue({ error: null });
    await completeSwap("ex1");
    expect(rpc).toHaveBeenCalledWith("complete_exchange", { p_exchange_id: "ex1" });
  });

  it("surfaces the database error", async () => {
    rpc.mockResolvedValue({ error: new Error("Only active exchanges can be completed") });
    await expect(completeSwap("ex1")).rejects.toThrow("Only active exchanges can be completed");
  });
});

describe("isSwapOverdue", () => {
  const NOW = new Date("2026-12-18T12:00:00Z").getTime();
  it("is true only once the due date has passed", () => {
    expect(isSwapOverdue("2026-12-18T11:59:00Z", NOW)).toBe(true);
    expect(isSwapOverdue("2026-12-18T12:01:00Z", NOW)).toBe(false);
    expect(isSwapOverdue(null, NOW)).toBe(false);
  });
});
