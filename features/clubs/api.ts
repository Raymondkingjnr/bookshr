import { createClient } from "@/lib/supabase/client";
import type { Database } from "@/types/database.types";

export type ClubOverview = Database["public"]["Views"]["club_overview"]["Row"];
type NigerianState = Database["public"]["Enums"]["nigerian_state"];

export async function getClubs({ state, limit = 3 }: { state?: NigerianState | null; limit?: number } = {}) {
  let query = createClient().from("club_overview").select("*").order("member_count", { ascending: false }).limit(limit);
  if (state) query = query.eq("state", state);
  const { data, error } = await query;
  if (error) throw error;
  return data;
}
