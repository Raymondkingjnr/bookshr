import { createClient } from "@/lib/supabase/client";
import type { Database } from "@/types/database.types";

export type NotificationType = Database["public"]["Enums"]["notification_type"];
type NotificationRow = Database["public"]["Tables"]["notifications"]["Row"];

const LIMIT = 30;

/** The signed-in reader's latest notifications, newest first. Rows come from the exchanges, bids and auction-close triggers; RLS limits them to the recipient. */
export async function getNotifications(userId: string) {
  const { data, error } = await createClient()
    .from("notifications")
    .select(
      `id, type, read_at, created_at,
       actor:profiles!notifications_actor_id_fkey(full_name),
       exchange:exchanges!notifications_exchange_id_fkey(
         requested:books!exchanges_requested_book_id_fkey(id, title),
         offered:books!exchanges_offered_book_id_fkey(title)
       ),
       book:books!notifications_book_id_fkey(id, title)`,
    )
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(LIMIT);
  if (error) throw error;
  return data;
}

export type AppNotification = Awaited<ReturnType<typeof getNotifications>>[number];

export async function getUnreadCount(userId: string) {
  const { count, error } = await createClient()
    .from("notifications")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId)
    .is("read_at", null);
  if (error) throw error;
  return count ?? 0;
}

// Only read_at is writable by clients (column grant + RLS).
export async function markNotificationRead(id: string) {
  const { error } = await createClient()
    .from("notifications")
    .update({ read_at: new Date().toISOString() })
    .eq("id", id)
    .is("read_at", null);
  if (error) throw error;
}

export async function markAllNotificationsRead(userId: string) {
  const { error } = await createClient()
    .from("notifications")
    .update({ read_at: new Date().toISOString() })
    .eq("user_id", userId)
    .is("read_at", null);
  if (error) throw error;
}

/** Calls onInsert with each new notification's type as it arrives over Realtime. Returns an unsubscribe function. */
export function subscribeToNotifications(userId: string, onInsert: (type: NotificationType) => void) {
  const supabase = createClient();
  const channel = supabase
    // A unique topic per call: supabase.channel() reuses a same-named channel, and Strict Mode's
    // subscribe → unsubscribe → subscribe would otherwise add callbacks to an already-subscribed one.
    .channel(`notifications:${userId}:${crypto.randomUUID()}`)
    .on<NotificationRow>(
      "postgres_changes",
      { event: "INSERT", schema: "public", table: "notifications", filter: `user_id=eq.${userId}` },
      (payload) => onInsert(payload.new.type),
    )
    .subscribe();
  return () => {
    supabase.removeChannel(channel);
  };
}
