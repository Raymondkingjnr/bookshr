"use client";

import Image from "next/image";
import Link from "next/link";
import { buttonClass } from "@/components/ui/button";
import { AuthLink } from "@/features/auth/auth-link";
import book1 from "@/asset/book1.jpg";
import book2 from "@/asset/book2.jpeg";
import book3 from "@/asset/book3.webp";

const COVERS = [
  { src: book1, className: "scale-[1.1]", rotate: "-rotate-6" },
  { src: book2, className: "", rotate: "rotate-2" },
  { src: book3, className: "", rotate: "rotate-6" },
];

export function ShelfBanner() {
  return (
    <section
      aria-labelledby="shelf-banner-heading"
      className="mx-auto max-w-[1800px] px-4 py-12 sm:px-6 lg:px-8 lg:py-10"
    >
      <div className="relative isolate overflow-hidden rounded-xl bg-primary-900 px-6 py-14 sm:px-10 sm:py-16 lg:px-16 lg:py-5">
        {/* Background decoration */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-40 -right-32 -z-10 size-[30rem] rounded-full border border-cream-50/10"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-16 -z-10 size-[22rem] rounded-full border border-cream-50/10"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-40 -left-32 -z-10 size-96 rounded-full bg-cream-50/[0.04] blur-3xl"
        />

        <div className="grid items-center gap-14 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12">
          {/* Content */}
          <div className="relative z-10 max-w-xl">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-cream-50/15 bg-cream-50/[0.07] px-3.5 py-2">
              <span className="bg-cream-200 size-1.5 rounded-full" />
              <span className="text-xs font-semibold tracking-[0.16em] text-cream-100/80 uppercase">
                A new chapter starts here
              </span>
            </div>

            <h2
              id="shelf-banner-heading"
              className="max-w-xl text-xl leading-[1.08] font-bold tracking-[-0.045em] text-cream-50 sm:text-5xl lg:text-3xl"
            >
              Your next favourite book might be <span className="text-cream-200">on someone else's shelf.</span>
            </h2>

            <p className="mt-6 max-w-md text-base leading-7 text-cream-100/70 sm:text-lg sm:leading-8">
              Give your books a new home and discover stories worth keeping. Swap a read, list a rare find, or let your
              next favourite book find its way to you.
            </p>

            <p className="mt-8 text-xs font-medium tracking-wide text-cream-100/45">READ · SWAP · DISCOVER</p>
          </div>

          {/* Book covers */}
          <div aria-hidden="true" className="relative mx-auto w-full max-w-lg py-8 sm:py-12 lg:py-8">
            <div className="absolute inset-x-8 bottom-5 h-20 rounded-full bg-black/30 blur-3xl" />

            <div className="relative flex items-center justify-center">
              {COVERS.map(({ src, className, rotate }, i) => (
                <div
                  key={i}
                  className={[
                    "relative aspect-[2/3] w-[31%] overflow-hidden rounded-lg bg-white shadow-2xl ring-1 shadow-black/40 ring-white/20 transition-transform duration-500 hover:z-20 hover:-translate-y-3 hover:rotate-0",
                    rotate,
                    i === 1 ? "z-10 scale-110" : "",
                    i === 0 ? "-mr-3" : "",
                    i === 2 ? "-ml-3" : "",
                  ].join(" ")}
                >
                  <Image
                    src={src}
                    alt=""
                    fill
                    placeholder="blur"
                    sizes="(min-width: 1024px) 10rem, 30vw"
                    className={`object-cover ${className}`}
                  />
                </div>
              ))}
            </div>

            <div className="relative mx-auto mt-10 flex w-fit items-center gap-3 rounded-full border border-white/10 bg-white/[0.07] px-5 py-3 backdrop-blur-md">
              <span className="flex -space-x-2">
                <span className="bg-cream-200 size-7 rounded-full border-2 border-primary-900" />
                <span className="size-7 rounded-full border-2 border-primary-900 bg-cream-100/60" />
                <span className="bg-cream-300 size-7 rounded-full border-2 border-primary-900" />
              </span>
              <span className="text-xs font-medium text-cream-100/80">Every book deserves another reader.</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
