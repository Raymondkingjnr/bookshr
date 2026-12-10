"use client";

import { useId } from "react";
import { Field, controlClass } from "./field";

type InputProps = React.InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  error?: string;
  hideLabel?: boolean;
  /** Decorative icon shown inside the field on the left, e.g. a lucide <Search />. */
  icon?: React.ReactNode;
};

export function Input({ label, error, required, hideLabel, icon, id, className = "", onBlur, ...props }: InputProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  return (
    <Field id={inputId} label={label} required={required} error={error} hideLabel={hideLabel}>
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
          <input
            id={inputId}
            required={required}
            className={`${controlClass} w-full ${icon ? "pl-9" : ""} ${className}`}
            {...props}
            {...a11y}
            onBlur={(e) => {
              a11y.onBlur(e);
              onBlur?.(e);
            }}
          />
        </div>
      )}
    </Field>
  );
}
