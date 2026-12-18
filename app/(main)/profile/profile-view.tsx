"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { MapPin, Plus } from "lucide-react";
import { Button, buttonClass } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { LoadError } from "@/features/books/book-grid";
import { useMyProfile } from "@/features/profiles/hooks";
import { initials } from "@/lib/format";
import { BookStats, MyBooks } from "./my-books";
import { ProfileForm } from "./profile-form";

export function ProfileView() {
  const { user, data: profile, isResolving, isError, refetch } = useMyProfile();
  const dialog = useRef<HTMLDialogElement>(null);
  // Remounts the form on each open so it starts from the saved profile.
  const [opened, setOpened] = useState(0);

  if (isResolving) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8" aria-busy="true" aria-label="Loading profile">
        <div className="flex items-center gap-6">
          <div className="size-24 shrink-0 animate-pulse rounded-full bg-gray-100 sm:size-32" />
          <div className="flex-1 space-y-3">
            <div className="h-8 w-56 animate-pulse rounded bg-gray-100" />
            <div className="h-4 w-40 animate-pulse rounded bg-gray-100" />
          </div>
        </div>
        <div className="mt-6 h-10 w-32 animate-pulse rounded-full bg-gray-100" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="py-14">
        <EmptyState
          title="You're signed out"
          description="Sign in again to see your profile."
          action={
            <Link href="/login?next=%2Fprofile" className={buttonClass("primary")}>
              Sign in
            </Link>
          }
        />
      </div>
    );
  }

  if (isError || !profile) {
    return (
      <div className="py-14">
        <LoadError what="your profile" onRetry={refetch} />
      </div>
    );
  }

  function openEditor() {
    setOpened((n) => n + 1);
    dialog.current?.showModal();
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <section aria-labelledby="profile-name" className="relative">
        <Link
          href="/books/new"
          aria-label="List a book"
          title="List a book"
          className={buttonClass("secondary", "absolute top-0 right-0 size-11 rounded-full border-0 p-0")}
        >
          <Plus aria-hidden className="size-5" />
        </Link>

        <div className="flex items-center gap-5 pr-14 sm:gap-6">
          <div
            aria-hidden
            className="flex size-24 shrink-0 items-center justify-center rounded-full bg-accent-100 text-3xl font-bold text-accent-700 sm:size-32 sm:text-4xl"
          >
            {initials(profile.full_name)}
          </div>
          <div className="min-w-0">
            <h1 id="profile-name" className="truncate text-2xl font-bold tracking-tight text-gray-900 sm:text-4xl">
              {profile.full_name}
            </h1>
            {profile.email && <p className="mt-1 truncate text-sm text-gray-500 sm:text-base">{profile.email}</p>}
          </div>
        </div>

        <BookStats userId={user.id} />

        <div className="mt-3 flex flex-col gap-2 text-sm">
          {profile.state ? (
            <span className="flex items-center gap-2 text-gray-900">
              <MapPin aria-hidden className="size-4 text-gray-500" />
              {profile.state}, Nigeria
            </span>
          ) : (
            <button
              type="button"
              onClick={openEditor}
              className="flex w-fit items-center gap-2 text-left text-gray-500 hover:text-gray-900"
            >
              <MapPin aria-hidden className="size-4" />
              <span>
                Add your state so nearby readers can find your books.{" "}
                <span className="font-medium text-gray-900 underline underline-offset-4">Add state</span>
              </span>
            </button>
          )}
          {profile.phone_number && (
            <span className="flex items-center gap-2 text-gray-900">
              <svg width="15px" height="15px" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path
                  d="M6.014 8.00613C6.12827 7.1024 7.30277 5.87414 8.23488 6.01043L8.23339 6.00894C9.14051 6.18132 9.85859 7.74261 10.2635 8.44465C10.5504 8.95402 10.3641 9.4701 10.0965 9.68787C9.7355 9.97883 9.17099 10.3803 9.28943 10.7834C9.5 11.5 12 14 13.2296 14.7107C13.695 14.9797 14.0325 14.2702 14.3207 13.9067C14.5301 13.6271 15.0466 13.46 15.5548 13.736C16.3138 14.178 17.0288 14.6917 17.69 15.27C18.0202 15.546 18.0977 15.9539 17.8689 16.385C17.4659 17.1443 16.3003 18.1456 15.4542 17.9421C13.9764 17.5868 8 15.27 6.08033 8.55801C5.97237 8.24048 5.99955 8.12044 6.014 8.00613Z"
                  fill="#0F0F0F"
                />
                <path
                  fill-rule="evenodd"
                  clip-rule="evenodd"
                  d="M12 23C10.7764 23 10.0994 22.8687 9 22.5L6.89443 23.5528C5.56462 24.2177 4 23.2507 4 21.7639V19.5C1.84655 17.492 1 15.1767 1 12C1 5.92487 5.92487 1 12 1C18.0751 1 23 5.92487 23 12C23 18.0751 18.0751 23 12 23ZM6 18.6303L5.36395 18.0372C3.69087 16.4772 3 14.7331 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12C21 16.9706 16.9706 21 12 21C11.0143 21 10.552 20.911 9.63595 20.6038L8.84847 20.3397L6 21.7639V18.6303Z"
                  fill="#0F0F0F"
                />
              </svg>
              {profile.phone_number}
            </span>
          )}
        </div>

        <Button variant="secondary" onClick={openEditor} className="mt-6 rounded-full border-0 px-5 py-2.5">
          Edit profile
        </Button>
      </section>

      <dialog
        ref={dialog}
        aria-labelledby="edit-profile-heading"
        // Clicking the backdrop (the dialog element itself) closes it.
        onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
        className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl bg-white p-0 text-gray-900 shadow-xl backdrop:bg-gray-900/40"
      >
        <ProfileForm key={opened} profile={profile} userId={user.id} onDone={() => dialog.current?.close()} />
      </dialog>

      <MyBooks userId={user.id} />
    </div>
  );
}
