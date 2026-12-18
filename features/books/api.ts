import { createClient } from "@/lib/supabase/client";
import type { Database } from "@/types/database.types";

export type BookListing = Database["public"]["Views"]["book_listings"]["Row"];
type NigerianState = Database["public"]["Enums"]["nigerian_state"];

const listings = () => createClient().from("book_listings").select("*");

export async function getEndingAuctions(limit = 5) {
  const { data, error } = await listings()
    .eq("auction_is_live", true)
    .order("auction_ends_at", { ascending: true })
    .limit(limit);
  if (error) throw error;
  return data;
}

// owner_state is the book's state, or the owner's profile state (signed-in readers only) when the book has none.
export async function getSwapListings({ state, limit = 5 }: { state?: NigerianState | null; limit?: number } = {}) {
  let query = listings()
    .eq("listing_type", "exchange")
    .in("status", ["available", "on_exchange"])
    .order("created_at", { ascending: false })
    .limit(limit);
  if (state) query = query.eq("owner_state", state);
  const { data, error } = await query;
  if (error) throw error;
  return data;
}

export async function getAvailableBookCount(state?: NigerianState | null) {
  let query = createClient()
    .from("book_listings")
    .select("id", { count: "exact", head: true })
    .eq("status", "available");
  if (state) query = query.eq("owner_state", state);
  const { count, error } = await query;
  if (error) throw error;
  return count ?? 0;
}

export type NewBook = Omit<Database["public"]["Tables"]["books"]["Insert"], "owner_id">;

export async function createBook(book: NewBook) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Your session has expired. Please sign in again.");
  const { data, error } = await supabase
    .from("books")
    .insert({ ...book, owner_id: user.id })
    .select("id")
    .single();
  if (error) throw error;
  return data;
}

export const COVER_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const COVER_MAX_BYTES = 5 * 1024 * 1024;

/** Uploads a cover to Cloudinary via a server-signed request and returns its https URL. */
export async function uploadCover(file: File) {
  const sign = await fetch("/api/cloudinary/sign", { method: "POST" });
  const params = await sign.json();
  if (!sign.ok) throw new Error(params.error ?? "Couldn't prepare the cover upload.");

  const { cloudName, apiKey, ...signed } = params;
  const body = new FormData();
  body.append("file", file);
  body.append("api_key", apiKey);
  for (const [key, value] of Object.entries(signed)) body.append(key, String(value));

  const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, { method: "POST", body });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error?.message ?? "Cover upload failed. Please try again.");
  return data.secure_url as string;
}

export const BOOKS_PAGE_SIZE = 24;
export type ListingType = Database["public"]["Enums"]["listing_type"];
export type BookFilters = { q?: string; type?: ListingType; state?: NigerianState };

// Strip characters that would break PostgREST's or=(...) syntax or act as wildcards.
const searchTerm = (q: string) => q.replace(/[,()"\\%*_:]/g, " ").trim();

/** Open listings (swaps not withdrawn/sold, live auctions), newest first; auctions alone sort by ending soonest. */
export async function getBooks({ q, type, state }: BookFilters, page = 0) {
  const from = page * BOOKS_PAGE_SIZE;
  let query = listings().in("status", ["available", "on_exchange"]);
  if (type === "auction") query = query.eq("auction_is_live", true).order("auction_ends_at", { ascending: true });
  else if (type === "exchange") query = query.eq("listing_type", "exchange").order("created_at", { ascending: false });
  else query = query.or("listing_type.eq.exchange,auction_is_live.is.true").order("created_at", { ascending: false });
  const term = q ? searchTerm(q) : "";
  if (term) query = query.or(`title.ilike."%${term}%",author.ilike."%${term}%"`);
  if (state) query = query.eq("owner_state", state);
  const { data, error } = await query.range(from, from + BOOKS_PAGE_SIZE - 1);
  if (error) throw error;
  return data;
}

export async function getBook(id: string) {
  const { data, error } = await listings().eq("id", id).maybeSingle();
  if (error) throw error;
  return data;
}

export async function getMyBooks(ownerId: string) {
  const { data, error } = await listings().eq("owner_id", ownerId).order("created_at", { ascending: false });
  if (error) throw error;
  return data;
}

// bidder is null for signed-out readers: profiles are only visible after sign-in.
export async function getBids(bookId: string) {
  const { data, error } = await createClient()
    .from("bids")
    .select("id, amount, created_at, bidder:profiles(full_name)")
    .eq("book_id", bookId)
    .order("amount", { ascending: false });
  if (error) throw error;
  return data;
}

export async function placeBid({ bookId, amount }: { bookId: string; amount: number }) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Your session has expired. Please sign in again.");
  const { error } = await supabase.from("bids").insert({ book_id: bookId, amount, bidder_id: user.id });
  if (error) throw error;
}

export async function withdrawBook(id: string) {
  const { error } = await createClient().from("books").update({ status: "withdrawn" }).eq("id", id);
  if (error) throw error;
}

/** The fields an owner may change from their profile. Status can only go from withdrawn back to available. */
export type BookUpdate = Pick<
  Database["public"]["Tables"]["books"]["Update"],
  "title" | "author" | "description" | "cover_url" | "auction_ends_at"
> & { status?: "available" };

export async function updateBook(id: string, changes: BookUpdate) {
  let query = createClient().from("books").update(changes).eq("id", id);
  // Guard the one allowed status change in the query itself, not just in the UI.
  if (changes.status) query = query.eq("status", "withdrawn");
  const { data, error } = await query.select("id");
  if (error) throw error;
  // RLS (or the status guard) filters the row out silently instead of erroring.
  if (!data.length) throw new Error("This book couldn't be updated. Refresh the page and try again.");
}

export async function deleteBook(id: string) {
  const { data, error } = await createClient()
    .from("books")
    .delete()
    .eq("id", id)
    .eq("status", "withdrawn")
    .select("id");
  // 23503: other rows (e.g. past swaps) still point at this book.
  if (error?.code === "23503") throw new Error("This book has swap or bid history, so it can't be deleted.");
  if (error) throw error;
  if (!data.length) throw new Error("Only withdrawn books can be deleted.");
}
