import Link from "next/link";
import { MapPin, Users } from "lucide-react";
import { formatNaira, initials } from "@/lib/format";
import type { ClubOverview } from "./api";

const badge = "rounded-full px-2 py-0.5 text-xs font-medium";

export function ClubCard({ club }: { club: ClubOverview }) {
  const name = club.name ?? "Book club";
  const members = club.member_count ?? 0;
  const limit = club.membership_limit;
  const fee = club.membership_fee ?? 0;

  return (
    <Link
      href={`/clubs/${club.id}`}
      className="group flex flex-col rounded-xl border-(length:--border-width-default) border-gray-100 bg-white p-5 shadow-sm transition-shadow hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500"
    >
      <div className="flex items-start gap-3">
        <span
          aria-hidden
          className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-primary-600 text-lg font-bold text-white"
        >
          {initials(name)}
        </span>
        <div className="min-w-0">
          <h3 className="truncate text-lg font-bold text-gray-900 group-hover:text-primary-600">{name}</h3>
          <p className="flex items-center gap-1 text-xs text-gray-500">
            <MapPin aria-hidden className="size-3.5 shrink-0" />
            <span className="truncate">{[club.state, club.meeting_location].filter(Boolean).join(" · ")}</span>
          </p>
        </div>
      </div>

      {club.description && <p className="mt-4 line-clamp-2 text-sm text-gray-500">{club.description}</p>}

      <div className="mt-auto flex items-center justify-between pt-4">
        {club.is_full ? (
          <span className={`${badge} bg-accent-100 text-accent-700`}>Full</span>
        ) : fee > 0 ? (
          <span className={`${badge} bg-primary-50 text-primary-600`}>{formatNaira(fee)} to join</span>
        ) : (
          <span className={`${badge} bg-blue-100 text-blue-700`}>Free</span>
        )}
        <span className="flex items-center gap-1 text-xs font-medium text-gray-500">
          <Users aria-hidden className="size-3.5" />
          {limit ? `${members} / ${limit}` : members} members
        </span>
      </div>

      {limit ? (
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-gray-100" role="presentation">
          <div
            className={`h-full rounded-full ${club.is_full ? "bg-accent-500" : "bg-primary-600"}`}
            style={{ width: `${Math.min(100, (members / limit) * 100)}%` }}
          />
        </div>
      ) : null}
    </Link>
  );
}
