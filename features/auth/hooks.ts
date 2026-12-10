import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { getCurrentUser, signIn, signInWithGoogle, signOut, signUp, type SignUpInput } from "./api";

export const authKeys = { user: ["auth", "user"] as const };

export const useCurrentUser = () => useQuery({ queryKey: authKeys.user, queryFn: getCurrentUser });

export function useSignIn(next: string) {
  const qc = useQueryClient();
  const router = useRouter();
  return useMutation({
    mutationFn: signIn,
    onSuccess: (user) => {
      qc.setQueryData(authKeys.user, user);
      toast.success("Welcome back");
      router.replace(next);
      router.refresh();
    },
    onError: (e: Error) => toast.error(e.message),
  });
}

export function useSignUp(next: string) {
  const qc = useQueryClient();
  const router = useRouter();
  return useMutation({
    mutationFn: (input: SignUpInput) => signUp(input, next),
    onSuccess: ({ needsConfirmation }) => {
      if (needsConfirmation) {
        toast.success("Check your email to confirm your account");
        return;
      }
      qc.invalidateQueries({ queryKey: authKeys.user });
      toast.success("Welcome to Bookshr");
      router.replace(next);
      router.refresh();
    },
    onError: (e: Error) => toast.error(e.message),
  });
}

export function useSignOut() {
  const qc = useQueryClient();
  const router = useRouter();
  return useMutation({
    mutationFn: signOut,
    onSuccess: () => {
      // Reset every query (user included) so no private data outlives the session; active ones refetch signed out.
      qc.resetQueries();
      toast.success("Signed out");
      router.replace("/");
      router.refresh();
    },
    onError: (e: Error) => toast.error(e.message),
  });
}

// Success leaves the page for Google, so only errors need handling here.
export const useGoogleSignIn = (next: string) =>
  useMutation({
    mutationFn: () => signInWithGoogle(next),
    onError: (e: Error) => toast.error(e.message),
  });
