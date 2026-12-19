import Link from "next/link";
import { LogoIcon } from "@/asset/icons/logo";

const COLUMNS = [
  {
    title: "Explore",
    links: [
      { href: "/books", label: "Books" },
      { href: "/clubs", label: "Book clubs" },
      { href: "/#how-it-works", label: "How it works" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="bg-primary-600 text-white">
      <div className="mx-auto flex max-w-[1800px] flex-col gap-10 px-4 py-5 sm:px-6 md:flex-row md:justify-between lg:px-8">
        <div className="max-w-xs">
          <LogoIcon fill="#fff" />
          <p className="mt-4 text-sm text-white/70">Swap, bid on and talk about books with readers near you.</p>
        </div>
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 sm:gap-16">
          {COLUMNS.map((col) => (
            <div key={col.title}>
              <p className="text-sm font-bold">{col.title}</p>
              <ul className="mt-4 flex flex-wrap gap-x-7 gap-y-3 sm:flex-col sm:gap-0 sm:space-y-3">
                {col.links.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className="text-sm text-white/70 transition-colors hover:text-white">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
      <div className="border-t-(length:--border-width-default) border-white/10 text-center">
        <p className="mx-auto px-4 py-6 text-xs text-white/60 sm:px-6 lg:px-8">
          Meet in safe, public places for every swap.
        </p>
      </div>
    </footer>
  );
}
