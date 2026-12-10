import { Clock3, Gavel } from "lucide-react";
import { Input } from "@/components/ui/input";
import type { ListingType } from "./listing-type-picker";

/** The exchange period or auction fields, depending on the listing type. */
export function ListingSettings({
  type,
  endsAtError,
  onEndsAtChange,
}: {
  type: ListingType;
  endsAtError?: string;
  onEndsAtChange: () => void;
}) {
  return type === "exchange" ? (
    <div className="rounded-xl border border-gray-200 bg-gray-50/70 p-4 sm:p-5">
      <div className="mb-4 flex items-center gap-2">
        <Clock3 className="size-4 text-primary-600" />
        <span className="text-sm font-semibold text-gray-800">Lending duration</span>
      </div>

      <Input
        key="exchange"
        label="Lending period (days)"
        name="periodDays"
        type="number"
        inputMode="numeric"
        min={1}
        max={365}
        step={1}
        defaultValue={14}
        required
      />

      <p className="mt-2 text-xs text-gray-500">Choose between 1 and 365 days.</p>
    </div>
  ) : (
    <div className="rounded-xl border border-gray-200 bg-gray-50/70 p-4 sm:p-5">
      <div className="mb-4 flex items-center gap-2">
        <Gavel className="size-4 text-primary-600" />
        <span className="text-sm font-semibold text-gray-800">Auction details</span>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Input
          key="auction-bid"
          label="Starting bid (₦)"
          name="startBid"
          type="number"
          inputMode="numeric"
          min={1}
          step={1}
          placeholder="e.g. 2,000"
          required
        />

        <Input
          key="auction-date"
          label="Auction ends"
          name="endsAt"
          type="datetime-local"
          error={endsAtError}
          onChange={onEndsAtChange}
          required
        />
      </div>

      <p className="mt-3 text-xs text-gray-500">Readers can place bids until the auction deadline.</p>
    </div>
  );
}
