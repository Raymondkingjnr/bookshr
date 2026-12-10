"use client";

import { useEffect } from "react";
import { RotateCcw } from "lucide-react";
import { Button, buttonClass } from "@/components/ui/button";
import { StatusScreen } from "@/components/layout/status-screen";
import "./globals.css";

// Replaces the root layout when it crashes, so it brings its own <html>, styles and a system-font fallback.
export default function GlobalError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="en" className="h-full antialiased">
      <body
        className="flex min-h-full flex-col bg-cream-50"
        style={{ fontFamily: "ui-sans-serif, system-ui, sans-serif" }}
      >
        <title>Something went wrong · Bookshr</title>
        <main className="flex flex-1 items-center">
          <StatusScreen
            eyebrow="Something went wrong"
            title="Bookshr couldn't load"
            description="We hit an unexpected problem loading the site. Try again, and if it keeps happening, come back in a few minutes."
            illustration="fallen"
            withLogo
          >
            <div className="flex flex-col gap-3 sm:flex-row">
              <Button onClick={retry}>
                <RotateCcw aria-hidden className="size-4" />
                Try again
              </Button>
              {/* A plain <a> forces a full reload, which is what a broken root layout needs. */}
              {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
              <a href="/" className={buttonClass("outline")}>
                Go home
              </a>
            </div>
          </StatusScreen>
        </main>
      </body>
    </html>
  );
}
