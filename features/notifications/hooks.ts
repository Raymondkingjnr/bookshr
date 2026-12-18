import { useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { bookKeys } from "@/features/books/hooks";
import { exchangeKeys } from "@/features/exchanges/hooks";
import {
  getNotifications,
  getUnreadCount,
  markAllNotificationsRead,
  markNotificationRead,
  subscribeToNotifications,
  type NotificationType,
} from "./api";

export const notificationKeys = {
  all: ["notifications"] as const,
  list: (userId: string) => [...notificationKeys.all, "list", userId] as const,
  unread: (userId: string) => [...notificationKeys.all, "unread", userId] as const,
};

const ARRIVAL_TOAST: Record<NotificationType, string> = {
  exchange_requested: "You have a new swap request",
  exchange_accepted: "Your swap request was accepted",
  exchange_declined: "Your swap request was rejected",
  bid_placed: "Someone bid on your book",
  auction_won: "You won an auction",
  auction_sold: "Your auction has a winner",
};

export const useNotifications = (userId: string) =>
  useQuery({ queryKey: notificationKeys.list(userId), queryFn: () => getNotifications(userId) });

export const useUnreadCount = (userId: string) =>
  useQuery({ queryKey: notificationKeys.unread(userId), queryFn: () => getUnreadCount(userId) });

export function useMarkNotificationRead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: markNotificationRead,
    onSuccess: () => qc.invalidateQueries({ queryKey: notificationKeys.all }),
    onError: (e: Error) => toast.error(e.message),
  });
}

export function useMarkAllNotificationsRead(userId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => markAllNotificationsRead(userId),
    onSuccess: () => qc.invalidateQueries({ queryKey: notificationKeys.all }),
    onError: (e: Error) => toast.error(e.message),
  });
}

/** Listens for new notifications while mounted: refreshes the bell and any open swap or auction screens, and toasts the news. */
export function useNotificationsRealtime(userId: string) {
  const qc = useQueryClient();
  useEffect(
    () =>
      subscribeToNotifications(userId, (type) => {
        qc.invalidateQueries({ queryKey: notificationKeys.all });
        qc.invalidateQueries({ queryKey: exchangeKeys.all });
        // Accepting puts both books on exchange; bids and auction results change listings too.
        if (type !== "exchange_requested" && type !== "exchange_declined")
          qc.invalidateQueries({ queryKey: bookKeys.all });
        toast.info(ARRIVAL_TOAST[type]);
      }),
    [userId, qc],
  );
}
