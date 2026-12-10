"use client";

import { useEffect } from "react";
import Link from "next/link";
import { RotateCcw } from "lucide-react";
import { Button, buttonClass } from "@/components/ui/button";
import { StatusScreen } from "@/components/layout/status-screen";

// Renders without the site header on purpose: the header may be what crashed.
export default function Error({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  // Server errors carry a digest that matches the server logs; the message itself is hidden in production.
  const digest = typeof error === "object" && error && "digest" in error ? String(error.digest) : undefined;

  return (
    <main className="flex min-h-screen flex-1 items-center bg-cream-50">
      <StatusScreen
        eyebrow="Something went wrong"
        title="A book slipped off the shelf"
        description="This page ran into an unexpected problem. Try again, and if it keeps happening, come back in a few minutes."
        illustration="fallen"
        withLogo
      >
        <div className="flex flex-col gap-3 sm:flex-row">
          <Button onClick={retry}>
            <RotateCcw aria-hidden className="size-4" />
            Try again
          </Button>
          <Link href="/" className={buttonClass("outline")}>
            Go home
          </Link>
        </div>
        {digest && (
          <p className="text-xs text-gray-500">
            Error reference: <code className="font-mono">{digest}</code>
          </p>
        )}
      </StatusScreen>
    </main>
  );
}
