"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useGoogleSignIn, useSignIn } from "@/features/auth/hooks";
import { safeNext } from "@/lib/safe-next";
import { AuthHeading, GoogleButton, OrDivider } from "../auth-ui";

export function LoginForm() {
  const params = useSearchParams();
  const next = safeNext(params.get("next"));
  const failed = params.has("error");
  const signIn = useSignIn(next);
  const google = useGoogleSignIn(next);

  useEffect(() => {
    // Set by /auth/callback when Google or an email link couldn't sign the user in. The id stops duplicates.
    if (failed) toast.error("Sign-in didn't work. Please try again.", { id: "auth-callback-error" });
  }, [failed]);

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    signIn.mutate({ email: String(form.get("email")), password: String(form.get("password")) });
  }

  return (
    <>
      <AuthHeading title="Welcome back" subtitle="Sign in to swap, bid and join book clubs." />
      <GoogleButton onClick={() => google.mutate()} loading={google.isPending} />
      <OrDivider />

      <form onSubmit={onSubmit} className="flex flex-col gap-5">
        <Input label="Email" name="email" type="email" autoComplete="email" placeholder="you@example.com" required />
        <Input label="Password" name="password" type="password" autoComplete="current-password" required />
        <Button type="submit" loading={signIn.isPending} className="mt-1 w-full">
          Sign in
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-gray-500">
        New to Bookshr?{" "}
        <Link
          href={next === "/" ? "/signup" : `/signup?next=${encodeURIComponent(next)}`}
          className="font-medium text-primary-600 hover:underline"
        >
          Create an account
        </Link>
      </p>
    </>
  );
}
