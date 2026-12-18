"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, MapPin } from "lucide-react";
import { buttonClass } from "@/components/ui/button";
import { AuthLink } from "@/features/auth/auth-link";
import { useAvailableBookCount } from "@/features/books/hooks";
import { useMyProfile } from "@/features/profiles/hooks";
import image1 from "@/asset/ThingsFallApart.jpg";
import image2 from "@/asset/book2.jpeg";
import image3 from "@/asset/book3.webp";

/*
 * Stage geometry (desktop reference, in px): 730 × 400.
 * - Side cards: 300 × 278, top at 96. Left at x=0, right at x=430.
 * - Centre card: 310 × 340, top at 60, x=210 (overlaps both side cards).
 * - Connector: CTA bottom (y=0) → junction (y=32) → centre card (y=60),
 *   and a rounded bracket from the junction down to each side card (y=96).
 * Everything below is expressed as % of that box so it scales on mobile.
 */
const HERO_BOOKS = [
  {
    id: "left",
    src: image1,
    alt: "Artistic colorful book collection",
    position: "top-[24%] left-0 h-[69.5%] w-[41.1%]",
    delay: "250ms",
  },
  {
    id: "right",
    src: image2,
    alt: "Open book and stacked books",
    position: "top-[24%] left-[58.9%] h-[69.5%] w-[41.1%]",
    delay: "350ms",
  },
  {
    id: "centre",
    src: image3,
    alt: "Open book resting on a stack",
    position: "top-[15%] left-[28.77%] z-10 h-[85%] w-[42.47%]",
    delay: "150ms",
  },
] as const;

function AvailableNote() {
  const { data: profile, isResolving } = useMyProfile();
  const state = profile?.state;
  const { data: count } = useAvailableBookCount(state, !isResolving);

  return (
    <p className="mx-auto mt-12 flex max-w-md items-center justify-center gap-2 text-center text-xs leading-relaxed text-gray-500 sm:text-sm">
      <MapPin className="size-4 shrink-0 text-primary-600" />
      {count
        ? `${count.toLocaleString("en-NG")} ${count === 1 ? "book is" : "books are"} ready to swap or bid on ${state ? `in ${state}` : "across Nigeria"} right now.`
        : "Readers in all 36 states and the FCT can list, swap and bid on books."}
    </p>
  );
}

/** Lines that link the call-to-action to the three books. */
function Connector() {
  const line =
    "fill-none stroke-gray-300 [stroke-dasharray:1] animate-[connector-draw_0.9s_ease-out_both] motion-reduce:animate-none";

  return (
    <svg
      aria-hidden
      viewBox="0 0 730 96"
      className="pointer-events-none absolute inset-x-0 top-0 h-[24%] w-full overflow-visible"
    >
      {/* CTA → centre book */}
      <path d="M365 0 V60" pathLength={1} vectorEffect="non-scaling-stroke" className={line} />
      {/* Bracket → side books */}
      <path
        d="M365 32 H167 Q135 32 135 64 V96"
        pathLength={1}
        vectorEffect="non-scaling-stroke"
        className={line}
        style={{ animationDelay: "150ms" }}
      />
      <path
        d="M365 32 H562 Q594 32 594 64 V96"
        pathLength={1}
        vectorEffect="non-scaling-stroke"
        className={line}
        style={{ animationDelay: "150ms" }}
      />
      <circle cx="365" cy="1.5" r="2.5" className="fill-gray-500" />
      <circle cx="365" cy="32" r="2.5" className="fill-gray-500" />
    </svg>
  );
}

export function Hero() {
  return (
    <section className="px-3 pt-3 sm:px-4 sm:pt-4">
      <div className="relative mx-auto max-w-[1800px] overflow-hidden rounded-[2rem] bg-[#F7F7F4] px-5 pt-14 pb-14 sm:px-10 sm:pt-16 sm:pb-20 lg:px-16 lg:pt-20">
        {/* Decorative circles */}
        <div
          aria-hidden
          className="pointer-events-none absolute -top-48 -right-32 size-[500px] rounded-full border border-gray-200/70"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -top-36 -right-20 size-[400px] rounded-full border border-gray-200/70"
        />

        {/* Intro */}
        <div className="relative z-10 mx-auto max-w-3xl text-center">
          <h1 className="text-4xl leading-[1.08] font-semibold tracking-[-0.055em] text-gray-950 sm:text-6xl lg:text-[76px]">
            A place to discover your next{" "}
            <span className="font-serif font-normal text-primary-700 italic">great read.</span>
          </h1>

          <p className="mx-auto mt-6 max-w-xl text-sm leading-7 text-gray-500 sm:text-base">
            Discover books worth reading, exchange stories with fellow readers, and find rare books waiting for a new
            home.
          </p>

          {/* Actions — grouped so the connector line leaves from one centred point */}
          <div className="mt-8 inline-flex items-center gap-1.5 rounded-2xl bg-gray-900/[0.04] p-1.5 ring-1 ring-gray-900/5">
            <Link href="/books" className={buttonClass("primary", "group gap-2 rounded-xl px-6 py-2 text-sm")}>
              Explore books
              <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>

            <AuthLink
              href="/books/new"
              className="rounded-xl bg-cream-50 px-6 py-2 text-sm font-semibold text-gray-800 transition-colors hover:text-primary-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500"
            >
              List your book
            </AuthLink>
          </div>
        </div>

        {/* Three-book stage, linked to the actions above */}
        <div className="relative mx-auto aspect-[730/400] w-full max-w-[730px]">
          <Connector />

          <div className="pointer-events-none absolute inset-x-[10%] -bottom-6 h-16 rounded-[50%] bg-gray-900/10 blur-2xl" />

          {HERO_BOOKS.map((book) => (
            <div
              key={book.id}
              className={`absolute animate-[book-in_0.7s_ease-out_both] p-1.5 duration-500 hover:-translate-y-2 motion-reduce:animate-none sm:p-2 ${book.position}`}
              style={{ animationDelay: book.delay }}
            >
              <div className="relative size-full overflow-hidden">
                <Image
                  src={book.src}
                  alt={book.alt}
                  fill
                  unoptimized
                  sizes="(min-width: 900px) 310px, 42vw"
                  className="object-contain"
                />
              </div>
            </div>
          ))}
        </div>

        {/* Floating labels — only where there is room beside the stage */}
        <div className="pointer-events-none absolute bottom-[24%] left-[5%] hidden rounded-xl border border-white bg-white/90 px-4 py-3 shadow-lg backdrop-blur-sm xl:block">
          <p className="text-[11px] text-gray-500">More than books</p>
          <p className="mt-1 text-xs font-semibold text-gray-900">A community of readers.</p>
        </div>

        <div className="pointer-events-none absolute right-[5%] bottom-[25%] hidden rounded-xl border border-white bg-white/90 px-4 py-3 shadow-lg backdrop-blur-sm xl:block">
          <p className="text-[11px] text-gray-500">Discover</p>
          <p className="mt-1 text-xs font-semibold text-gray-900">Your next great read.</p>
        </div>

        <AvailableNote />
      </div>
    </section>
  );
}
