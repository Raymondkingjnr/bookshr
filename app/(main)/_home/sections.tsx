"use client";

import Link from "next/link";
import { BookOpen, ChevronRight, MessageCircle, Repeat } from "lucide-react";
import { buttonClass } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { AuthLink } from "@/features/auth/auth-link";
import { BookCard } from "@/features/books/book-card";
import { BookSkeletons, LoadError, bookGrid } from "@/features/books/book-grid";
import { useEndingAuctions, useSwapListings } from "@/features/books/hooks";
import { ClubCard } from "@/features/clubs/club-card";
import { useClubs } from "@/features/clubs/hooks";
import { useMyProfile } from "@/features/profiles/hooks";

type SectionProps = {
  id?: string;
  title: string;
  subtitle: string;
  link?: { href: string; label: string };
  children: React.ReactNode;
};

function Section({ id, title, subtitle, link, children }: SectionProps) {
  const headingId = `${id ?? title.toLowerCase().replace(/\W+/g, "-")}-heading`;
  return (
    <section
      id={id}
      aria-labelledby={headingId}
      className="mx-auto max-w-[1800px] scroll-mt-20 px-4 py-14 sm:px-6 lg:px-8"
    >
      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          <h2 id={headingId} className="text-base font-bold tracking-tight text-gray-900 md:text-xl">
            {title}
          </h2>
          <p className="mt-1 text-sm text-gray-500">{subtitle}</p>
        </div>
        {link && (
          <Link
            href={link.href}
            className="group flex shrink-0 items-center gap-1 text-sm font-medium text-primary-600 hover:text-primary-700"
          >
            {link.label}
            <ChevronRight aria-hidden className="size-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}

function ListBookAction() {
  return (
    <AuthLink href="/books/new" className={buttonClass("primary")}>
      List a book
    </AuthLink>
  );
}

export function AuctionsSection() {
  const { data, isPending, isError, refetch } = useEndingAuctions();
  return (
    <Section
      title="Auctions ending soon"
      subtitle="Bid before the clock runs out."
      link={{ href: "/books?type=auction", label: "See all auctions" }}
    >
      {isPending ? (
        <BookSkeletons />
      ) : isError ? (
        <LoadError what="auctions" onRetry={refetch} />
      ) : data.length === 0 ? (
        <EmptyState
          title="No live auctions right now"
          description="Have a rare or signed copy? Put it up for auction and let readers bid."
          action={<ListBookAction />}
        />
      ) : (
        <div className={bookGrid}>
          {data.map((book) => (
            <BookCard key={book.id} book={book} />
          ))}
        </div>
      )}
    </Section>
  );
}

export function SwapsSection() {
  const { data: profile, isResolving } = useMyProfile();
  const state = profile?.state;
  const { data, isPending, isError, refetch } = useSwapListings(state, !isResolving);

  return (
    <Section
      title={state ? "Available to swap near you" : "Available to swap"}
      subtitle={
        state ? `Books from readers in ${state} you can borrow today.` : "Books from readers you can borrow today."
      }
      link={{ href: "/books?type=exchange", label: "Browse all books" }}
    >
      {isPending ? (
        <BookSkeletons />
      ) : isError ? (
        <LoadError what="books" onRetry={refetch} />
      ) : data.length === 0 ? (
        <EmptyState
          title={state ? `No books to swap in ${state} yet` : "No books to swap yet"}
          description="Be the first: list a book you've finished and swap it for one you want to read."
          action={<ListBookAction />}
        />
      ) : (
        <div className={bookGrid}>
          {data.map((book) => (
            <BookCard key={book.id} book={book} />
          ))}
        </div>
      )}
    </Section>
  );
}

export function ClubsSection() {
  const { data: profile, isResolving } = useMyProfile();
  const state = profile?.state;
  const { data, isPending, isError, refetch } = useClubs(state, !isResolving);

  return (
    <Section
      title={state ? `Book clubs in ${state}` : "Book clubs"}
      subtitle="Meet readers, discuss books and swap copies after."
      link={{ href: "/clubs", label: "All book clubs" }}
    >
      {isPending ? (
        <div className="grid gap-4 md:grid-cols-3" aria-busy="true" aria-label="Loading book clubs">
          {Array.from({ length: 3 }, (_, i) => (
            <div key={i} className="h-44 animate-pulse rounded-xl bg-white shadow-sm" />
          ))}
        </div>
      ) : isError ? (
        <LoadError what="book clubs" onRetry={refetch} />
      ) : data.length === 0 ? (
        <EmptyState
          title={state ? `No book clubs in ${state} yet` : "No book clubs yet"}
          description="Start one and invite readers to meet, discuss and swap."
          action={
            <AuthLink href="/clubs/new" className={buttonClass("primary")}>
              Create a club
            </AuthLink>
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-3">
          {data.map((club) => (
            <ClubCard key={club.id} club={club} />
          ))}
        </div>
      )}
    </Section>
  );
}

const STEPS = [
  {
    icon: BookOpen,
    title: "List your book",
    body: "Snap the cover, choose swap or auction, and set your terms.",
  },
  {
    icon: Repeat,
    title: "Swap or bid",
    body: "Request a swap with one of your books, or place the highest bid.",
  },
  {
    icon: MessageCircle,
    title: "Meet up or chat",
    body: "Arrange the handover on WhatsApp and meet in a safe, public place.",
  },
];

export function HowItWorks() {
  return (
    <div className="bg-cream-100">
      <section
        id="how-it-works"
        aria-labelledby="how-heading"
        className="mx-auto max-w-7xl scroll-mt-20 px-4 py-20 sm:px-6 lg:px-8"
      >
        <h2 id="how-heading" className="text-center text-xl font-bold tracking-tight text-gray-900">
          How Bookshr works
        </h2>

        <ol className="relative mt-16 grid gap-10 md:grid-cols-3 md:gap-12">
          {/* Connecting line */}
          <div aria-hidden="true" className="absolute top-0 right-0 left-0 hidden h-px bg-gray-200 md:block" />

          {STEPS.map(({ title, body }) => (
            <li key={title} className="relative pt-8">
              <span
                aria-hidden="true"
                className="absolute top-0 left-0 hidden size-2 -translate-y-1/2 rounded-full bg-primary-500 md:block"
              />

              <h3 className="text-md font-semibold text-gray-900">{title}</h3>

              <p className="mt-3 max-w-sm text-xs leading-7 text-gray-500">{body}</p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
