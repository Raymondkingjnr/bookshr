"use client";

import { useId } from "react";
import { Field, controlClass } from "./field";

type TextareaProps = React.TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label: string;
  error?: string;
};

export function Textarea({ label, error, required, id, className = "", onBlur, ...props }: TextareaProps) {
  const autoId = useId();
  const textareaId = id ?? autoId;
  return (
    <Field id={textareaId} label={label} required={required} error={error}>
      {(a11y) => (
        <textarea
          id={textareaId}
          required={required}
          className={`${controlClass} min-h-24 ${className}`}
          {...props}
          {...a11y}
          onBlur={(e) => {
            a11y.onBlur(e);
            onBlur?.(e);
          }}
        />
      )}
    </Field>
  );
}
