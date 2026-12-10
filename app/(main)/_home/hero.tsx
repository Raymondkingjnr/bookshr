"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, MapPin, Sparkles } from "lucide-react";
import { buttonClass } from "@/components/ui/button";
import { AuthLink } from "@/features/auth/auth-link";
import { useAvailableBookCount } from "@/features/books/hooks";
import { useMyProfile } from "@/features/profiles/hooks";

const books = [
  {
    src: "https://cdn.pixabay.com/photo/2017/09/27/06/41/book-2791129_1280.jpg",
    alt: "Artistic colorful book collection",
    style: "-rotate-[12deg] translate-y-5",
  },
  {
    src: "https://cdn.pixabay.com/photo/2014/09/11/18/32/books-441866_1280.jpg",
    alt: "Stack of hardcover books",
    style: "-rotate-[6deg] -translate-y-1",
  },
  {
    src: "https://cdn.pixabay.com/photo/2022/01/18/20/36/education-6948139_1280.jpg",
    alt: "Open book resting on a stack",
    style: "rotate-[1deg] -translate-y-5",
  },
  {
    src: "https://cdn.pixabay.com/photo/2018/11/13/18/04/books-3813612_1280.jpg",
    alt: "Collection of reading books",
    style: "rotate-[8deg] translate-y-1",
  },
  {
    src: "https://cdn.pixabay.com/photo/2017/10/15/09/06/book-2852903_1280.jpg",
    alt: "Open book and stacked books",
    style: "rotate-[13deg] translate-y-7",
  },
];

function AvailableNote() {
  const { data: profile, isResolving } = useMyProfile();
  const state = profile?.state;
  const { data: count } = useAvailableBookCount(state, !isResolving);

  return (
    <p className="mx-auto mt-10 flex max-w-md items-center justify-center gap-2 text-center text-xs leading-relaxed text-gray-500 sm:text-sm">
      <MapPin className="size-4 shrink-0 text-primary-600" />
      {count
        ? `${count.toLocaleString("en-NG")} ${count === 1 ? "book is" : "books are"} ready to swap or bid on ${state ? `in ${state}` : "across Nigeria"} right now.`
        : "Readers in all 36 states and the FCT can list, swap and bid on books."}
    </p>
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

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link href="/books" className={buttonClass("primary", "group gap-2 px-7 py-2 text-sm")}>
              Explore books
              <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>

            <AuthLink
              href="/books/new"
              className="rounded-xl border border-gray-200 bg-white px-7 py-2 text-sm font-semibold text-gray-800 transition-colors hover:border-primary-600 hover:text-primary-700"
            >
              List your book
            </AuthLink>
          </div>
        </div>

        {/* Overlapping book gallery */}
        <div className="relative mx-auto mt-14 flex h-[190px] max-w-[850px] items-center justify-center sm:mt-16 sm:h-[280px] lg:mt-20 lg:h-[310px]">
          <div className="pointer-events-none absolute bottom-4 left-1/2 h-12 w-[65%] -translate-x-1/2 rounded-[50%] bg-gray-900/10 blur-2xl" />

          {books.map((book, index) => (
            <div
              key={book.src}
              className={`relative h-[145px] w-[105px] shrink-0 overflow-hidden rounded-xl border-[3px] border-white bg-white shadow-[0_15px_35px_rgba(0,0,0,0.13)] transition-all duration-500 hover:z-20 hover:-translate-y-5 hover:rotate-0 sm:h-[220px] sm:w-[155px] sm:rounded-2xl sm:border-4 lg:h-[260px] lg:w-[180px] ${index !== 0 ? "-ml-8 sm:-ml-12" : ""} ${book.style}`}
              style={{ zIndex: index + 1 }}
            >
              <Image
                src={book.src}
                alt={book.alt}
                fill
                unoptimized
                sizes="(min-width: 1024px) 180px, (min-width: 640px) 155px, 105px"
                className="object-cover"
              />
            </div>
          ))}
        </div>

        {/* Floating labels */}
        <div className="pointer-events-none absolute bottom-[24%] left-[5%] hidden rounded-xl border border-white bg-white/90 px-4 py-3 shadow-lg backdrop-blur-sm sm:block">
          <p className="text-[11px] text-gray-500">More than books</p>
          <p className="mt-1 text-xs font-semibold text-gray-900">A community of readers.</p>
        </div>

        <div className="pointer-events-none absolute right-[5%] bottom-[25%] hidden rounded-xl border border-white bg-white/90 px-4 py-3 shadow-lg backdrop-blur-sm sm:block">
          <p className="text-[11px] text-gray-500">Discover</p>
          <p className="mt-1 text-xs font-semibold text-gray-900">Your next great read.</p>
        </div>

        <AvailableNote />
      </div>
    </section>
  );
}
