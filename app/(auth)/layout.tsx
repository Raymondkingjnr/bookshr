import Image from "next/image";
import authImg from "@/asset/auth-img.jpg";
import { LogoIcon } from "@/asset/icons/logo";

// Stepped "bookshelf" silhouette: flat on the right, rounded tabs reaching left at different depths.
const SHELF_PATH =
  "M1,0 H0.62 V0.06 Q0.62,0.11 0.57,0.11 H0.25 Q0.19,0.11 0.19,0.17 V0.27 Q0.19,0.33 0.25,0.33 H0.41 Q0.46,0.33 0.46,0.37 Q0.46,0.41 0.41,0.41 H0.29 Q0.24,0.41 0.24,0.46 V0.48 Q0.24,0.53 0.29,0.53 H0.35 Q0.40,0.53 0.40,0.57 Q0.40,0.61 0.35,0.61 H0.06 Q0,0.61 0,0.67 V0.90 Q0,0.96 0.06,0.96 H0.70 Q0.74,0.96 0.74,0.98 V1 H1 Z";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-screen flex-1 bg-cream-50 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
      <div className="flex flex-col px-6 py-8 sm:px-12 lg:px-16">
        <LogoIcon size={20} />

        <main className="flex flex-1 items-center justify-center py-10">
          <div className="w-full max-w-sm">{children}</div>
        </main>

        <p className="text-xs text-gray-500">Swap, bid and read together across Nigeria.</p>
      </div>

      <aside aria-hidden className="relative hidden overflow-hidden lg:block">
        <svg className="absolute size-0">
          <clipPath id="auth-shelf" clipPathUnits="objectBoundingBox">
            <path d={SHELF_PATH} />
          </clipPath>
        </svg>

        <div className="absolute inset-0 drop-shadow-2xl">
          <div className="absolute inset-0 [clip-path:url(#auth-shelf)]">
            <Image src={authImg} alt="" fill priority placeholder="blur" sizes="55vw" className="object-cover" />
            <div className="absolute inset-0 bg-linear-to-t from-primary-900/90 via-primary-900/25 to-primary-900/10" />

            <div className="absolute top-[19%] left-[25%] flex gap-2">
              {["Swap", "Bid", "Book clubs"].map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border-(length:--border-width-default) border-white/30 bg-white/15 px-3 py-1 text-xs font-medium text-white backdrop-blur-md"
                >
                  {tag}
                </span>
              ))}
            </div>

            <div className="absolute right-12 bottom-[9%] left-[7%] max-w-lg">
              <h2 className="text-4xl leading-tight font-bold tracking-tight text-white">
                Every book deserves a second reader.
              </h2>
              <p className="mt-3 text-base text-cream-100/85">
                Swap books with readers near you, bid on rare finds, and join book clubs across Nigeria.
              </p>
            </div>
          </div>
        </div>

        {/* Cream "pins" echo the reference artwork and sit on the shelf edges. */}
        <span className="absolute top-[13.5%] left-[22%] size-10 rounded-full bg-cream-50 shadow-lg" />
        <span className="absolute top-[64%] left-[3.5%] size-12 rounded-full bg-cream-50 shadow-lg" />
        <span className="absolute top-[44%] left-[27%] size-4 rounded-full bg-accent-500 ring-4 ring-cream-50" />
      </aside>
    </div>
  );
}
