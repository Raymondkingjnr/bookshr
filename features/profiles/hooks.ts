import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { bookKeys } from "@/features/books/hooks";
import { useCurrentUser } from "@/features/auth/hooks";
import { getProfile, updateProfile, type ProfileUpdate } from "./api";

export const profileKeys = {
  all: ["profiles"] as const,
  detail: (id: string) => [...profileKeys.all, id] as const,
};

/** The signed-in reader's profile; `data` is undefined while signed out. */
export function useMyProfile() {
  const { data: user, isPending: userPending } = useCurrentUser();
  const query = useQuery({
    queryKey: profileKeys.detail(user?.id ?? ""),
    queryFn: () => getProfile(user!.id),
    enabled: !!user,
  });
  return { ...query, user, isResolving: userPending || (!!user && query.isPending) };
}

/** Another user's profile (e.g. a book's owner). RLS returns nothing while signed out, so pass undefined then. */
export const useProfile = (userId: string | undefined) =>
  useQuery({ queryKey: profileKeys.detail(userId ?? ""), queryFn: () => getProfile(userId!), enabled: !!userId });

export function useUpdateProfile(userId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (changes: ProfileUpdate) => updateProfile(userId, changes),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: profileKeys.all });
      // Listings show the owner's state, and home sections filter by yours.
      qc.invalidateQueries({ queryKey: bookKeys.all });
      toast.success("Profile updated");
    },
    onError: (e: Error) => toast.error(e.message),
  });
}
