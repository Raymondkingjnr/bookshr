import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { bookKeys } from "@/features/books/hooks";
import { cancelSwap, getBookRequests, getMyPendingRequest, requestSwap, respondToSwap } from "./api";

export const exchangeKeys = {
  all: ["exchanges"] as const,
  pending: (bookId: string, userId: string) => [...exchangeKeys.all, "pending", bookId, userId] as const,
  forBook: (bookId: string) => [...exchangeKeys.all, "book", bookId] as const,
};

export const useMyPendingRequest = (bookId: string, userId: string | undefined) =>
  useQuery({
    queryKey: exchangeKeys.pending(bookId, userId ?? ""),
    queryFn: () => getMyPendingRequest(bookId, userId!),
    enabled: !!userId,
  });

export function useRequestSwap() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: requestSwap,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: exchangeKeys.all });
      toast.success("Swap request sent");
    },
    onError: (e: Error) => toast.error(e.message),
  });
}

export function useCancelSwap() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: cancelSwap,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: exchangeKeys.all });
      toast.success("Swap request cancelled");
    },
    onError: (e: Error) => toast.error(e.message),
  });
}

export const useBookRequests = (bookId: string, ownerId: string) =>
  useQuery({ queryKey: exchangeKeys.forBook(bookId), queryFn: () => getBookRequests(bookId, ownerId) });

export function useRespondToSwap() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: respondToSwap,
    onSuccess: (_, { accept }) => {
      qc.invalidateQueries({ queryKey: exchangeKeys.all });
      // Accepting changes both books' status.
      if (accept) qc.invalidateQueries({ queryKey: bookKeys.all });
      toast.success(accept ? "Swap accepted" : "Request rejected");
    },
    // A stale list (e.g. the requester cancelled meanwhile) refreshes so the real status shows.
    onError: (e: Error) => {
      qc.invalidateQueries({ queryKey: exchangeKeys.all });
      toast.error(e.message);
    },
  });
}
