"use client";

import { useState } from "react";

type Control = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;

type FieldProps = {
  id: string;
  label: string;
  required?: boolean;
  error?: string;
  /** Keep the label for screen readers only, e.g. search boxes with an icon and placeholder. */
  hideLabel?: boolean;
  children: (a11y: {
    "aria-invalid": boolean;
    "aria-describedby"?: string;
    onBlur: (e: React.FocusEvent<Control>) => void;
    onInvalid: (e: React.FormEvent<Control>) => void;
  }) => React.ReactNode;
};

// Shared label + required asterisk + error-under-input behaviour for Input, Textarea and Select.
export function Field({ id, label, required, error, hideLabel, children }: FieldProps) {
  const [invalid, setInvalid] = useState<string>();
  const message = error ?? invalid;
  const requiredMessage = `${label} is required`;
  const errorId = `${id}-error`;

  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className={hideLabel ? "sr-only" : "text-sm font-medium text-gray-900"}>
        {label}
        {required && <span className="ml-0.5 text-red-500">*</span>}
      </label>
      {children({
        "aria-invalid": !!message,
        "aria-describedby": message ? errorId : undefined,
        onBlur: (e) => setInvalid(required && !e.currentTarget.value.trim() ? requiredMessage : undefined),
        onInvalid: (e) => {
          e.preventDefault(); // replace the browser bubble with our inline message
          const { validity, validationMessage } = e.currentTarget;
          setInvalid(validity.valueMissing ? requiredMessage : validationMessage);
        },
      })}
      {message && (
        <p id={errorId} className="text-xs text-red-600">
          {message}
        </p>
      )}
    </div>
  );
}

export const controlClass =
  "rounded-md border-(length:--border-width-default) border-gray-300 px-3 py-2 text-sm text-gray-900 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-50 aria-invalid:border-red-500 bg-white transition-colors";
