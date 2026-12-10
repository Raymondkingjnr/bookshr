import { createClient } from "@/lib/supabase/client";
import type { Database } from "@/types/database.types";

// RLS only lets signed-in users read profiles; callers pass the current user's id.
export async function getProfile(userId: string) {
  const { data, error } = await createClient()
    .from("profiles")
    .select("id, full_name, email, phone_number, state, avatar_url")
    .eq("id", userId)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export type ProfileUpdate = Pick<
  Database["public"]["Tables"]["profiles"]["Update"],
  "full_name" | "state" | "phone_number"
>;

export async function updateProfile(userId: string, changes: ProfileUpdate) {
  const { error } = await createClient().from("profiles").update(changes).eq("id", userId);
  if (error) throw error;
}
