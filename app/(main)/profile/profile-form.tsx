import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import type { NigerianState } from "@/features/auth/api";
import { useMyProfile, useUpdateProfile } from "@/features/profiles/hooks";
import { Constants } from "@/types/database.types";

type Profile = NonNullable<ReturnType<typeof useMyProfile>["data"]>;

export function ProfileForm({ profile, userId, onDone }: { profile: Profile; userId: string; onDone: () => void }) {
  const update = useUpdateProfile(userId);

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    update.mutate(
      {
        full_name: String(form.get("fullName")).trim(),
        state: form.get("state") as NigerianState,
        phone_number: String(form.get("phone") ?? "").trim() || null,
      },
      { onSuccess: onDone },
    );
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4 p-6">
      <div className="mb-1 flex items-center justify-between gap-4">
        <h2 id="edit-profile-heading" className="text-lg font-bold">
          Edit profile
        </h2>

        <button
          aria-label="Close"
          onClick={onDone}
          className="grid h-7 w-7 place-content-center rounded-full border-0 bg-gray-200 p-0"
        >
          <X size={16} strokeWidth={2.9} />
        </button>
      </div>

      <Input
        label="Full name"
        name="fullName"
        autoComplete="name"
        maxLength={120}
        defaultValue={profile.full_name}
        required
      />
      <Select label="State" name="state" defaultValue={profile.state ?? ""} required>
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
        defaultValue={profile.phone_number ?? ""}
        placeholder="0801 234 5678"
      />
      {profile.email && (
        <p className="text-xs text-gray-500">
          Signed in as <span className="break-all text-gray-900">{profile.email}</span>. Your email can&apos;t be
          changed here.
        </p>
      )}

      <div className="mt-2 flex justify-end gap-3">
        <Button variant="outline" onClick={onDone}>
          Cancel
        </Button>
        <Button type="submit" loading={update.isPending}>
          Save changes
        </Button>
      </div>
    </form>
  );
}
