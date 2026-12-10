"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCurrentUser } from "./hooks";

/** Link to an action page; signed-out visitors go to sign in and come back here afterwards. */
export function AuthLink({ href, ...props }: Omit<React.ComponentProps<typeof Link>, "href"> & { href: string }) {
  const pathname = usePathname();
  const { data: user } = useCurrentUser();
  return <Link href={user ? href : `/login?next=${encodeURIComponent(pathname)}`} {...props} />;
}
