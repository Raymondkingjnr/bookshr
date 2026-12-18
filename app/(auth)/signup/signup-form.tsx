"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import type { NigerianState } from "@/features/auth/api";
import { useGoogleSignIn, useSignUp } from "@/features/auth/hooks";
import { safeNext } from "@/lib/safe-next";
import { Constants } from "@/types/database.types";
import { AuthHeading, GoogleButton, OrDivider } from "../auth-ui";

export function SignupForm() {
  const next = safeNext(useSearchParams().get("next"));
  const signUp = useSignUp(next);
  const google = useGoogleSignIn(next);

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    signUp.mutate({
      fullName: String(form.get("fullName")),
      email: String(form.get("email")),
      password: String(form.get("password")),
      state: form.get("state") as NigerianState,
      phone: String(form.get("phone") ?? ""),
    });
  }

  return (
    <>
      <AuthHeading title="Join Bookshr" subtitle="Create your account in less than a minute." />
      <GoogleButton onClick={() => google.mutate()} loading={google.isPending} />
      <OrDivider />

      <form onSubmit={onSubmit} className="flex flex-col gap-5">
        <Input label="Full name" name="fullName" autoComplete="name" maxLength={120} placeholder="Ada Obi" required />
        <Input label="Email" name="email" type="email" autoComplete="email" placeholder="you@example.com" required />
        <Input
          label="Password"
          name="password"
          type="password"
          autoComplete="new-password"
          minLength={8}
          placeholder="At least 8 characters"
          required
        />
        <div className="grid grid-cols-2 gap-3">
          <Select label="State" name="state" defaultValue="" required>
            <option value="" disabled>
              Select state
            </option>
            {Constants.public.Enums.nigerian_state.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </Select>
          <Input
            label="Phone / WhatsApp"
            name="phone"
            type="tel"
            autoComplete="tel"
            maxLength={20}
            placeholder="0801 234 5678"
            pattern="\+?[0-9 \-]{7,20}"
            title="Digits only, e.g. 0801 234 5678"
            required
          />
        </div>

        <Button type="submit" loading={signUp.isPending} className="mt-1 w-full">
          Create account
        </Button>
        <p className="-mt-2 text-xs text-gray-500">
          By creating an account you agree to meet in safe, public places for swaps.
        </p>
      </form>

      <p className="mt-6 text-center text-sm text-gray-500">
        Already have an account?{" "}
        <Link
          href={next === "/" ? "/login" : `/login?next=${encodeURIComponent(next)}`}
          className="font-medium text-primary-600 hover:underline"
        >
          Sign in
        </Link>
      </p>
    </>
  );
}
