"use client";

import { useId } from "react";
import { ChevronDown } from "lucide-react";
import { Field, controlClass } from "./field";

type SelectProps = React.SelectHTMLAttributes<HTMLSelectElement> & {
  label: string;
  error?: string;
  hideLabel?: boolean;
  /** Decorative icon shown inside the field on the left, e.g. a lucide <MapPin />. */
  icon?: React.ReactNode;
};

export function Select({
  label,
  error,
  required,
  hideLabel,
  icon,
  id,
  className = "",
  onBlur,
  children,
  ...props
}: SelectProps) {
  const autoId = useId();
  const selectId = id ?? autoId;
  return (
    <Field id={selectId} label={label} required={required} error={error} hideLabel={hideLabel}>
      {(a11y) => (
        <div className="relative">
          {icon && (
            <span
              aria-hidden
              className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-gray-500 [&>svg]:size-4"
            >
              {icon}
            </span>
          )}
          <select
            id={selectId}
            required={required}
            className={`${controlClass} w-full appearance-none pr-9 ${icon ? "pl-9" : ""} ${className}`}
            {...props}
            {...a11y}
            onBlur={(e) => {
              a11y.onBlur(e);
              onBlur?.(e);
            }}
          >
            {children}
          </select>
          <ChevronDown
            aria-hidden
            className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-gray-500"
          />
        </div>
      )}
    </Field>
  );
}
