import { createClient } from "@/lib/supabase/client";

export type SwapRequestInput = {
  requestedBookId: string;
  ownerId: string;
  offeredBookId: string;
  periodDays: number;
  message?: string;
};

/** The signed-in reader's pending request for a book, or null. RLS only shows exchanges you're part of. */
export async function getMyPendingRequest(bookId: string, userId: string) {
  const { data, error } = await createClient()
    .from("exchanges")
    .select("id, period_days, offered_book_id")
    .eq("requested_book_id", bookId)
    .eq("requester_id", userId)
    .eq("status", "pending")
    .maybeSingle();
  if (error) throw error;
  return data;
}

// The exchanges_before_insert trigger re-checks ownership, availability and the period limit.
export async function requestSwap({ requestedBookId, ownerId, offeredBookId, periodDays, message }: SwapRequestInput) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Your session has expired. Please sign in again.");
  const { error } = await supabase.from("exchanges").insert({
    requested_book_id: requestedBookId,
    offered_book_id: offeredBookId,
    period_days: periodDays,
    message: message?.trim() || null,
    requester_id: user.id,
    owner_id: ownerId,
  });
  if (error) throw error;
}

export async function cancelSwap(exchangeId: string) {
  const { error } = await createClient().rpc("cancel_exchange", { p_exchange_id: exchangeId });
  if (error) throw error;
}

/** Every request made for one of the owner's books, newest first. RLS limits exchanges to their two parties. */
export async function getBookRequests(bookId: string, ownerId: string) {
  const { data, error } = await createClient()
    .from("exchanges")
    .select(
      `id, status, message, period_days, created_at, responded_at, due_at,
       requester:profiles!exchanges_requester_id_fkey(full_name, state, phone_number, email),
       offered:books!exchanges_offered_book_id_fkey(id, title, author, cover_url)`,
    )
    .eq("requested_book_id", bookId)
    .eq("owner_id", ownerId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data;
}

export type BookRequest = Awaited<ReturnType<typeof getBookRequests>>[number];

// respond_to_exchange checks the caller owns the book; accepting puts both books on exchange and declines other pending requests for them.
export async function respondToSwap({ exchangeId, accept }: { exchangeId: string; accept: boolean }) {
  const { error } = await createClient().rpc("respond_to_exchange", { p_exchange_id: exchangeId, p_accept: accept });
  if (error) throw error;
}

/** The accepted swap a book is part of (as the requested or the offered book), or null. RLS only returns it to the swap's two parties. */
export async function getActiveSwap(bookId: string) {
  const { data, error } = await createClient()
    .from("exchanges")
    .select("id, due_at")
    .eq("status", "accepted")
    .or(`requested_book_id.eq.${bookId},offered_book_id.eq.${bookId}`)
    .limit(1)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export type ActiveSwap = NonNullable<Awaited<ReturnType<typeof getActiveSwap>>>;

// complete_exchange lets either party end an accepted swap; it sets both books back to available.
export async function completeSwap(exchangeId: string) {
  const { error } = await createClient().rpc("complete_exchange", { p_exchange_id: exchangeId });
  if (error) throw error;
}
