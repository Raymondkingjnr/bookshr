import type { Metadata } from "next";
import Link from "next/link";
import { Search } from "lucide-react";
import { buttonClass } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { StatusScreen } from "@/components/layout/status-screen";

export const metadata: Metadata = { title: "Page not found · Bookshr" };

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-1 flex-col bg-cream-50">
      <SiteHeader />
      <main className="flex flex-1 items-center">
        <StatusScreen
          eyebrow="Error 404"
          title="This page is missing from the shelf"
          description="The link may be broken, or the page may have moved. Search for a book or head back home to keep browsing."
          illustration="missing"
        >
          <form action="/books" role="search" className="w-full max-w-sm">
            <Input
              label="Search books or authors"
              hideLabel
              name="q"
              type="search"
              icon={<Search />}
              placeholder="Search books or authors"
            />
          </form>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link href="/" className={buttonClass("primary")}>
              Back to home
            </Link>
            <Link href="/books" className={buttonClass("outline")}>
              Browse books
            </Link>
          </div>
        </StatusScreen>
      </main>
      <SiteFooter />
    </div>
  );
}
