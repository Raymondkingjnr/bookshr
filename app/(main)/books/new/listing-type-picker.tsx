import { CheckCircle2, Gavel, Repeat } from "lucide-react";

const LISTING_TYPES = [
  {
    value: "exchange",
    label: "Book exchange",
    description: "Let someone borrow your book and discover another one.",
    Icon: Repeat,
    badge: "Reader to reader",
  },
  {
    value: "auction",
    label: "Auction",
    description: "Let readers compete to buy your book.",
    Icon: Gavel,
    badge: "Highest bidder wins",
  },
] as const;

export type ListingType = (typeof LISTING_TYPES)[number]["value"];

export function ListingTypePicker({
  value: type,
  onChange,
}: {
  value: ListingType;
  onChange: (type: ListingType) => void;
}) {
  return (
    <fieldset className="grid gap-3 sm:grid-cols-2">
      <legend className="sr-only">Listing type</legend>

      {LISTING_TYPES.map(({ value, label, description, Icon, badge }) => {
        const selected = type === value;

        return (
          <label
            key={value}
            className={`relative flex cursor-pointer flex-col gap-4 rounded-xl border p-4 transition-all duration-200 ${
              selected
                ? "border-primary-500 bg-primary-50/70 shadow-sm ring-1 ring-primary-500"
                : "border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50"
            }`}
          >
            <input
              type="radio"
              name="listingType"
              value={value}
              checked={selected}
              onChange={() => onChange(value)}
              className="sr-only"
            />

            <div className="flex items-center justify-between">
              <div
                className={`flex size-10 items-center justify-center rounded-lg ${
                  selected ? "bg-primary-100 text-primary-700" : "bg-gray-100 text-gray-600"
                }`}
              >
                <Icon className="size-5" />
              </div>

              {selected ? (
                <CheckCircle2 className="size-5 text-primary-600" />
              ) : (
                <span className="size-5 rounded-full border border-gray-300" />
              )}
            </div>

            <div>
              <h4 className="text-sm font-semibold text-gray-900">{label}</h4>
              <p className="mt-1 text-xs leading-relaxed text-gray-500">{description}</p>
            </div>

            <span
              className={`w-fit rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                selected ? "bg-primary-100 text-primary-700" : "bg-gray-100 text-gray-500"
              }`}
            >
              {badge}
            </span>
          </label>
        );
      })}
    </fieldset>
  );
}

export function SectionHeading({ number, title, description }: { number: string; title: string; description: string }) {
  return (
    <div className="flex gap-3">
      <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary-50 text-sm font-semibold text-primary-700">
        {number}
      </span>
      <div>
        <h3 className="text-sm font-semibold text-gray-900">{title}</h3>
        <p className="mt-1 text-xs leading-relaxed text-gray-500">{description}</p>
      </div>
    </div>
  );
}
