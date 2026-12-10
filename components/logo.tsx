import Link from "next/link";
import { BookOpen } from "lucide-react";

export function Logo({ tone = "dark" }: { tone?: "dark" | "light" }) {
  return (
    <Link
      href="/"
      className="flex w-fit items-center gap-2.5 rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary-500"
    >
      <span className="flex size-9 items-center justify-center rounded-md bg-accent-500 text-white shadow-sm">
        <BookOpen aria-hidden className="size-5" strokeWidth={2} />
      </span>
      <span className={`text-lg font-bold tracking-tight ${tone === "light" ? "text-white" : "text-gray-900"}`}>
        Bookshr
      </span>
    </Link>
  );
}
