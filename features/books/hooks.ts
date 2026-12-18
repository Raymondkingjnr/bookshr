import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import type { Database } from "@/types/database.types";
import {
  BOOKS_PAGE_SIZE,
  createBook,
  deleteBook,
  getAvailableBookCount,
  getBids,
  getBook,
  getBooks,
  getEndingAuctions,
  getMyBooks,
  getSwapListings,
  placeBid,
  updateBook,
  uploadCover,
  withdrawBook,
  type BookFilters,
  type BookUpdate,
  type NewBook,
} from "./api";

type NigerianState = Database["public"]["Enums"]["nigerian_state"] | null | undefined;

export const bookKeys = {
  all: ["books"] as const,
  endingAuctions: () => [...bookKeys.all, "auctions", "ending"] as const,
  swaps: (state: NigerianState) => [...bookKeys.all, "swaps", state ?? "all"] as const,
  availableCount: (state: NigerianState) => [...bookKeys.all, "available-count", state ?? "all"] as const,
  list: (filters: BookFilters) => [...bookKeys.all, "list", filters] as const,
  detail: (id: string) => [...bookKeys.all, "detail", id] as const,
  bids: (id: string) => [...bookKeys.all, "bids", id] as const,
  mine: (ownerId: string) => [...bookKeys.all, "mine", ownerId] as const,
};

export const useEndingAuctions = () =>
  useQuery({ queryKey: bookKeys.endingAuctions(), queryFn: () => getEndingAuctions() });

export const useSwapListings = (state: NigerianState, enabled = true) =>
  useQuery({ queryKey: bookKeys.swaps(state), queryFn: () => getSwapListings({ state }), enabled });

export const useAvailableBookCount = (state: NigerianState, enabled = true) =>
  useQuery({ queryKey: bookKeys.availableCount(state), queryFn: () => getAvailableBookCount(state), enabled });

export function useCreateBook() {
  const qc = useQueryClient();
  const router = useRouter();
  return useMutation({
    // Upload only on submit so abandoned forms don't leave orphaned images in Cloudinary.
    mutationFn: async ({ cover, ...book }: NewBook & { cover?: File | null }) =>
      createBook({ ...book, cover_url: cover ? await uploadCover(cover) : null }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: bookKeys.all });
      toast.success("Your book is listed");
      // shortcut: no book detail page yet, so land on home; switch to `/books/${id}` once it exists.
      router.push("/");
    },
    onError: (e: Error) => toast.error(e.message),
  });
}

export const useBooks = (filters: BookFilters, enabled = true) =>
  useInfiniteQuery({
    queryKey: bookKeys.list(filters),
    queryFn: ({ pageParam }) => getBooks(filters, pageParam),
    initialPageParam: 0,
    getNextPageParam: (last, pages) => (last.length === BOOKS_PAGE_SIZE ? pages.length : undefined),
    enabled,
  });

export const useBook = (id: string) => useQuery({ queryKey: bookKeys.detail(id), queryFn: () => getBook(id) });

export const useBids = (id: string, enabled = true) =>
  useQuery({ queryKey: bookKeys.bids(id), queryFn: () => getBids(id), enabled });

export const useMyBooks = (ownerId: string | undefined) =>
  useQuery({ queryKey: bookKeys.mine(ownerId ?? ""), queryFn: () => getMyBooks(ownerId!), enabled: !!ownerId });

export function usePlaceBid(bookId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (amount: number) => placeBid({ bookId, amount }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: bookKeys.all });
      toast.success("Bid placed");
    },
    // A losing race (someone outbid you first) refreshes the bids so the new minimum shows.
    onError: (e: Error) => {
      qc.invalidateQueries({ queryKey: bookKeys.bids(bookId) });
      qc.invalidateQueries({ queryKey: bookKeys.detail(bookId) });
      toast.error(e.message);
    },
  });
}

export function useWithdrawBook(bookId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => withdrawBook(bookId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: bookKeys.all });
      toast.success("Listing withdrawn");
    },
    onError: (e: Error) => toast.error(e.message),
  });
}

export function useUpdateBook(bookId: string, successMessage = "Book updated") {
  const qc = useQueryClient();
  return useMutation({
    // Upload only on submit, like useCreateBook, so a cancelled edit leaves no orphaned image.
    mutationFn: async ({ cover, ...changes }: BookUpdate & { cover?: File | null }) =>
      updateBook(bookId, cover ? { ...changes, cover_url: await uploadCover(cover) } : changes),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: bookKeys.all });
      toast.success(successMessage);
    },
    onError: (e: Error) => toast.error(e.message),
  });
}

export function useDeleteBook(bookId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => deleteBook(bookId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: bookKeys.all });
      toast.success("Book deleted");
    },
    onError: (e: Error) => toast.error(e.message),
  });
}
