import Link from "next/link";
import Image from "next/image";

export function Logo({ tone = "dark" }: { tone?: "dark" | "light" }) {
  return (
    <Link
      href="/"
      className="flex w-fit items-center gap-2.5 rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary-500"
    >
      <Image
        src={tone === "light" ? "/brand/bookshr-wordmark-light.svg" : "/brand/bookshr-wordmark.svg"}
        alt="Bookshr"
        width={68}
        height={40}
        priority
        className="h-5 w-auto"
      />
    </Link>
  );
}
