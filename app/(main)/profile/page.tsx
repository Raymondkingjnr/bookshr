import type { Metadata } from "next";
import { ProfileView } from "./profile-view";

export const metadata: Metadata = { title: "Your profile · Bookshr" };

// Signed-out visitors are redirected to /login by the proxy (PROTECTED_PREFIXES).
export default function ProfilePage() {
  return <ProfileView />;
}
