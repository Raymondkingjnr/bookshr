"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { LogOut, Plus, Search, UserRound } from "lucide-react";
import { buttonClass } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AuthLink } from "@/features/auth/auth-link";
import { useSignOut } from "@/features/auth/hooks";
import { NotificationBell } from "@/features/notifications/notification-bell";
import { useMyProfile } from "@/features/profiles/hooks";
import { initials } from "@/lib/format";
import { LogoIcon } from "@/asset/icons/logo";

const NAV = [
  { href: "/books", label: "Books" },
  { href: "/clubs", label: "Book clubs" },
  { href: "/#how-it-works", label: "How it works" },
];

const listLabel = (
  <>
    <Plus aria-hidden className="size-4" />
    <span className="hidden sm:inline">List a book</span>
    <span className="sm:hidden">List</span>
  </>
);

const menuItem =
  "flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm font-medium text-gray-900 transition-colors focus-visible:bg-cream-100 focus-visible:outline-none disabled:opacity-60";

function AccountMenu({ label }: { label: string }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const signOut = useSignOut();

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-label="Account menu"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="flex size-7 items-center justify-center rounded-full bg-primary-50 text-base font-extrabold text-primary-600 ring-2 ring-white transition hover:ring-primary-500 focus-visible:ring-primary-500 focus-visible:outline-none"
      >
        {label}
      </button>
      {open && (
        <div
          role="menu"
          className="absolute right-0 mt-2 flex w-50 flex-col gap-3 rounded-xl border border-gray-100 bg-white px-1 py-2 shadow-lg"
        >
          <Link
            role="menuitem"
            href="/profile"
            onClick={() => setOpen(false)}
            className={`${menuItem} border border-gray-100`}
          >
            <UserRound aria-hidden className="size-4 text-gray-500" />
            Profile
          </Link>
          <button
            role="menuitem"
            type="button"
            disabled={signOut.isPending}
            onClick={() => signOut.mutate()}
            className={`${menuItem} bg-red-800 text-white`}
          >
            <LogOut aria-hidden className="size-4 text-gray-50" />
            {signOut.isPending ? "Logging out…" : "Log out"}
          </button>
        </div>
      )}
    </div>
  );
}

export function SiteHeader() {
  const { user, data: profile, isResolving } = useMyProfile();

  return (
    <header className="sticky top-0 z-30 border-b-(length:--border-width-default) border-gray-100 bg-white/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1800px] items-center gap-6 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2">
          <LogoIcon />
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-md px-3 py-2 text-sm font-medium text-gray-900 transition-colors hover:bg-cream-100"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <form action="/books" role="search" className="ml-auto hidden w-full max-w-sm lg:block">
          <Input
            label="Search books, authors or clubs"
            hideLabel
            name="q"
            type="search"
            icon={<Search />}
            placeholder="Search books, authors or clubs"
          />
        </form>

        <div className="ml-auto flex items-center gap-2 sm:gap-3 lg:ml-0">
          {/* AuthLink reads the URL, which dynamic routes can't prerender; the fallback still works because the proxy guards /books/new. */}
          <Suspense
            fallback={
              <Link href="/books/new" className={buttonClass("primary", "whitespace-nowrap")}>
                {listLabel}
              </Link>
            }
          >
            <AuthLink href="/books/new" className={buttonClass("primary", "whitespace-nowrap")}>
              {listLabel}
            </AuthLink>
          </Suspense>

          {isResolving ? (
            <span aria-hidden className="size-9 animate-pulse rounded-full bg-gray-100" />
          ) : user ? (
            <>
              <NotificationBell userId={user.id} />
              <AccountMenu label={initials(profile?.full_name ?? user.email ?? "?")} />
            </>
          ) : (
            <Link
              href="/login"
              className="rounded-md px-2 py-2 text-sm font-medium whitespace-nowrap text-gray-900 hover:text-primary-600"
            >
              Sign in
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
