"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { MapPin, Phone, Plus } from "lucide-react";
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
              <Phone aria-hidden className="size-4 text-gray-500" />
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
