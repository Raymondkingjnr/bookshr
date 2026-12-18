"use client";

import { useState } from "react";
import { ArrowRight, MapPin, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useCreateBook } from "@/features/books/hooks";
import { useMyProfile } from "@/features/profiles/hooks";
import { Constants, type Database } from "@/types/database.types";
import { CoverPicker } from "./cover-picker";
import { ListingSettings } from "./listing-settings";
import { ListingTypePicker, SectionHeading, type ListingType } from "./listing-type-picker";

type NigerianState = Database["public"]["Enums"]["nigerian_state"];

export function AddBookForm() {
  const [type, setType] = useState<ListingType>("exchange");
  const [endsAtError, setEndsAtError] = useState<string>();
  const [cover, setCover] = useState<File | null>(null);

  const createBook = useCreateBook();
  const { data: profile } = useMyProfile();
  const hasWhatsapp = Boolean(profile?.phone_number?.trim());

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!hasWhatsapp) return;

    const form = new FormData(e.currentTarget);
    const text = (name: string) => String(form.get(name) ?? "").trim();

    const base = {
      title: text("title"),
      author: text("author"),
      description: text("description") || null,
      // Left empty, the book takes the owner's profile state.
      state: (text("state") as NigerianState) || profile?.state || null,
      cover,
    };

    if (type === "exchange") {
      const periodDays = Number(form.get("periodDays"));

      if (!Number.isInteger(periodDays) || periodDays < 1 || periodDays > 365) {
        return;
      }

      createBook.mutate({
        ...base,
        listing_type: "exchange",
        exchange_period_days: periodDays,
      });
      return;
    }

    const endsAt = new Date(text("endsAt"));

    if (!text("endsAt") || Number.isNaN(endsAt.getTime()) || endsAt.getTime() <= Date.now()) {
      setEndsAtError("Choose a valid future date and time.");
      return;
    }

    const startBid = Number(form.get("startBid"));

    if (!Number.isFinite(startBid) || startBid < 1) return;

    setEndsAtError(undefined);

    createBook.mutate({
      ...base,
      listing_type: "auction",
      start_bid: startBid,
      auction_ends_at: endsAt.toISOString(),
    });
  }

  return (
    <form onSubmit={onSubmit} className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
      <div className="space-y-8 p-5 sm:p-8">
        {/* Listing type */}
        <section className="space-y-4">
          <SectionHeading
            number="01"
            title="Choose your listing type"
            description="How would you like other readers to get this book?"
          />

          <ListingTypePicker
            value={type}
            onChange={(value) => {
              setType(value);
              setEndsAtError(undefined);
            }}
          />
        </section>

        <div className="border-t border-gray-100" />

        {/* Book information */}
        <section className="space-y-5">
          <SectionHeading
            number="02"
            title="Book information"
            description="Tell readers a little about the book you're listing."
          />

          <div className="grid gap-5 sm:grid-cols-2">
            <Input label="Book title" name="title" maxLength={300} placeholder="e.g. Things Fall Apart" required />

            <Input label="Author" name="author" maxLength={200} placeholder="e.g. Chinua Achebe" required />
          </div>

          <Textarea
            label="Description"
            name="description"
            maxLength={2000}
            rows={4}
            placeholder="Tell readers about the edition, condition, or anything special about this copy..."
          />

          <Select label="State" name="state" defaultValue="" icon={<MapPin />}>
            <option value="">{profile?.state ? `Use my profile state (${profile.state})` : "Select state"}</option>
            {Constants.public.Enums.nigerian_state.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </Select>

          <CoverPicker file={cover} onChange={setCover} />
        </section>

        <div className="border-t border-gray-100" />

        {/* Listing settings */}
        <section className="space-y-5">
          <SectionHeading
            number="03"
            title="Listing settings"
            description={
              type === "exchange"
                ? "Set how long another reader can borrow your book."
                : "Set your opening price and when the auction should end."
            }
          />

          <ListingSettings type={type} endsAtError={endsAtError} onEndsAtChange={() => setEndsAtError(undefined)} />
        </section>
      </div>

      {/* Footer */}
      <div className="flex flex-col gap-4 border-t border-gray-100 bg-gray-50/70 px-4 py-5 min-[420px]:px-5 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <div className="flex items-start gap-2 text-xs text-gray-500 sm:items-center">
          <Sparkles className="size-4 text-primary-600" />
          <span className="min-w-0">Your book deserves another reader.</span>
        </div>

        <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-center sm:justify-end">
          {!hasWhatsapp && (
            <p className="text-xs leading-relaxed text-gray-600 sm:max-w-xs sm:text-right">
              Add a WhatsApp number to your{" "}
              <a href="/profile" className="font-medium text-primary-700 underline">
                profile
              </a>{" "}
              before listing a book.
            </p>
          )}
          <Button
            type="submit"
            disabled={!hasWhatsapp}
            loading={createBook.isPending}
            className="w-full shrink-0 gap-2 sm:w-auto"
          >
            List my book
            <ArrowRight className="size-4" />
          </Button>
        </div>
      </div>
    </form>
  );
}
