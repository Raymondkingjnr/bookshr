import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { BookOpen, ImagePlus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { COVER_MAX_BYTES, COVER_TYPES } from "@/features/books/api";

type CoverPickerProps = {
  file: File | null;
  onChange: (file: File | null) => void;
  /** The saved cover when editing; shown until a new image is picked. */
  currentUrl?: string | null;
};

export function CoverPicker({ file, onChange, currentUrl }: CoverPickerProps) {
  const [error, setError] = useState<string>();
  const preview = useMemo(() => (file ? URL.createObjectURL(file) : undefined), [file]);
  useEffect(
    () => () => {
      if (preview) URL.revokeObjectURL(preview);
    },
    [preview],
  );

  function pick(e: React.ChangeEvent<HTMLInputElement>) {
    const picked = e.currentTarget.files?.[0];
    e.currentTarget.value = "";

    if (!picked) return;

    if (!COVER_TYPES.includes(picked.type)) {
      setError("Choose a JPG, PNG or WebP image.");
      return;
    }

    if (picked.size > COVER_MAX_BYTES) {
      setError("Image must be 5 MB or smaller.");
      return;
    }

    setError(undefined);
    onChange(picked);
  }

  return (
    <Field id="cover" label="Book cover" error={error}>
      {(a11y) => (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex aspect-[3/4] w-28 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-gray-200 bg-gray-50">
            {preview || currentUrl ? (
              <Image
                src={preview ?? currentUrl!}
                alt={preview ? "Book cover preview" : "Current book cover"}
                fill
                unoptimized
                className="object-cover"
              />
            ) : (
              <div className="flex flex-col items-center gap-2 text-gray-400">
                <BookOpen className="size-8" strokeWidth={1.3} />
                <span className="text-[10px] font-medium">Preview</span>
              </div>
            )}
          </div>

          <div className="flex flex-1 flex-col items-start gap-2">
            <div>
              <p className="text-sm font-medium text-gray-800">
                {file ? file.name : currentUrl ? "Current cover" : "Upload your book cover"}
              </p>
              <p className="mt-1 text-xs text-gray-500">A clear cover image helps readers recognize your book.</p>
            </div>

            <div className="flex items-center gap-2">
              <label className="hover:border-primary-400 inline-flex cursor-pointer items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-700 shadow-sm transition hover:bg-primary-50">
                <ImagePlus className="size-4" />
                {file || currentUrl ? "Change image" : "Choose image"}
                <input
                  id="cover"
                  type="file"
                  accept={COVER_TYPES.join(",")}
                  onChange={pick}
                  className="sr-only"
                  aria-invalid={a11y["aria-invalid"]}
                  aria-describedby={a11y["aria-describedby"]}
                />
              </label>

              {file && (
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => {
                    onChange(null);
                    setError(undefined);
                  }}
                  className="gap-1 px-3 py-2 text-xs"
                >
                  <X className="size-3.5" />
                  Remove
                </Button>
              )}
            </div>

            <p className="text-[11px] text-gray-400">JPG, PNG or WebP · Maximum 5 MB</p>
          </div>
        </div>
      )}
    </Field>
  );
}
