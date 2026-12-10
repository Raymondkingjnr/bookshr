import { beforeEach, describe, expect, it, vi } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import * as booksApi from "@/features/books/api";
import * as clubsApi from "@/features/clubs/api";
import { useAvailableBookCount, useEndingAuctions, useSwapListings } from "@/features/books/hooks";
import { useClubs } from "@/features/clubs/hooks";

vi.mock("@/features/books/api");
vi.mock("@/features/clubs/api");

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
    {children}
  </QueryClientProvider>
);

beforeEach(() => vi.clearAllMocks());

describe("book and club hooks", () => {
  it("useEndingAuctions returns live auctions", async () => {
    vi.mocked(booksApi.getEndingAuctions).mockResolvedValue([{ id: "b1" }] as never);
    const { result } = renderHook(useEndingAuctions, { wrapper });
    await waitFor(() => expect(result.current.data).toEqual([{ id: "b1" }]));
  });

  it("useAvailableBookCount counts books in a state", async () => {
    vi.mocked(booksApi.getAvailableBookCount).mockResolvedValue(38);
    const { result } = renderHook(() => useAvailableBookCount("Kano"), { wrapper });
    await waitFor(() => expect(result.current.data).toBe(38));
    expect(booksApi.getAvailableBookCount).toHaveBeenCalledWith("Kano");
  });

  it("useSwapListings filters by state and waits while disabled", async () => {
    vi.mocked(booksApi.getSwapListings).mockResolvedValue([]);
    const { rerender } = renderHook(({ enabled }) => useSwapListings("Lagos", enabled), {
      wrapper,
      initialProps: { enabled: false },
    });
    expect(booksApi.getSwapListings).not.toHaveBeenCalled();
    rerender({ enabled: true });
    await waitFor(() => expect(booksApi.getSwapListings).toHaveBeenCalledWith({ state: "Lagos" }));
  });

  it("useClubs surfaces API errors", async () => {
    vi.mocked(clubsApi.getClubs).mockRejectedValue(new Error("boom"));
    const { result } = renderHook(() => useClubs(null), { wrapper });
    await waitFor(() => expect(result.current.isError).toBe(true));
  });
});
