import { createClient } from "@/lib/supabase/client";
import type { Database } from "@/types/database.types";

export type NigerianState = Database["public"]["Enums"]["nigerian_state"];

export type SignInInput = { email: string; password: string };
export type SignUpInput = SignInInput & {
  fullName: string;
  state: NigerianState;
  phone?: string;
};

const callbackUrl = (next: string) => `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`;

export async function getCurrentUser() {
  // Signed-out visitors get { user: null } plus an "session missing" error; that's not a failure.
  const { data } = await createClient().auth.getUser();
  return data.user;
}

export async function signOut() {
  const { error } = await createClient().auth.signOut();
  if (error) throw error;
}

export async function signIn({ email, password }: SignInInput) {
  const { data, error } = await createClient().auth.signInWithPassword({ email, password });
  if (error) {
    throw new Error(error.code === "invalid_credentials" ? "Incorrect email or password." : error.message);
  }
  return data.user;
}

// Profile row is created by the on_auth_user_created trigger from this metadata.
export async function signUp({ fullName, email, password, state, phone }: SignUpInput, next = "/") {
  const { data, error } = await createClient().auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: callbackUrl(next),
      data: { full_name: fullName.trim(), state, phone_number: phone?.trim() || null },
    },
  });
  if (error) throw error;
  // No session means Supabase sent a confirmation email first.
  return { needsConfirmation: !data.session };
}

export async function signInWithGoogle(next = "/") {
  const { error } = await createClient().auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: callbackUrl(next) },
  });
  if (error) throw error;
}
