"use client";

import { Children, useId, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import { Field, controlClass } from "./field";

type SelectProps = Omit<React.SelectHTMLAttributes<HTMLSelectElement>, "onChange"> & {
  label: string;
  error?: string;
  hideLabel?: boolean;
  icon?: React.ReactNode;
  onValueChange?: (value: string) => void;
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
  onValueChange,
  children,
  value,
  defaultValue,
  name,
  disabled,
}: SelectProps) {
  const autoId = useId();
  const selectId = id ?? autoId;
  const [open, setOpen] = useState(false);
  const [internalValue, setInternalValue] = useState(String(defaultValue ?? ""));
  const listboxId = `${selectId}-options`;
  const buttonRef = useRef<HTMLButtonElement>(null);
  const options = Children.toArray(children).filter(
    (child): child is React.ReactElement<React.OptionHTMLAttributes<HTMLOptionElement>> =>
      typeof child === "object" && child !== null && "props" in child && child.type === "option",
  );
  const selectedValue = value === undefined ? internalValue : String(value);
  const selectedOption = options.find((option) => option.props.value === selectedValue);
  const selectedLabel = selectedOption?.props.children ?? "Select an option";

  function choose(nextValue: string) {
    if (value === undefined) setInternalValue(nextValue);
    onValueChange?.(nextValue);
    setOpen(false);
    buttonRef.current?.focus();
  }

  return (
    <Field id={selectId} label={label} required={required} error={error} hideLabel={hideLabel}>
      {(a11y) => (
        <div className="relative">
          <select
            id={selectId}
            name={name}
            value={selectedValue}
            required={required}
            disabled={disabled}
            tabIndex={-1}
            aria-hidden="true"
            className="pointer-events-none absolute size-px opacity-0"
            onChange={(event) => choose(event.target.value)}
            onInvalid={a11y.onInvalid}
            onBlur={(event) => {
              a11y.onBlur(event);
              onBlur?.(event);
            }}
          >
            {children}
          </select>
          <button
            ref={buttonRef}
            type="button"
            aria-haspopup="listbox"
            aria-expanded={open}
            aria-controls={listboxId}
            aria-describedby={a11y["aria-describedby"]}
            disabled={disabled}
            className={`${controlClass} flex w-full items-center justify-between gap-3 text-left ${icon ? "pl-9" : ""} ${className}`}
            onClick={() => setOpen((current) => !current)}
            onKeyDown={(event) => {
              if (event.key === "Escape") setOpen(false);
              if (event.key === "ArrowDown" || event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                setOpen(true);
              }
            }}
          >
            {icon && <span className="text-gray-500 [&>svg]:size-4">{icon}</span>}
            <span className="min-w-0 flex-1 truncate">{selectedLabel}</span>
            <ChevronDown
              aria-hidden="true"
              className={`size-4 shrink-0 text-gray-500 transition-transform ${open ? "rotate-180" : ""}`}
            />
          </button>
          {open && (
            <ul
              id={listboxId}
              role="listbox"
              aria-label={label}
              className="absolute z-50 mt-2 max-h-64 w-full overflow-y-auto rounded-lg border border-gray-300 bg-white p-1.5 shadow-xl"
            >
              {options.map((option, index) => {
                const optionValue = String(option.props.value ?? option.props.children ?? "");
                const active = optionValue === selectedValue;
                return (
                  <li key={`${optionValue}-${index}`} role="option" aria-selected={active}>
                    <button
                      type="button"
                      disabled={option.props.disabled}
                      className={`flex w-full items-center justify-between rounded-md px-3 py-2 text-left text-sm transition-colors focus-visible:outline-2 focus-visible:outline-primary-500 disabled:opacity-50 ${active ? "bg-primary-50 font-medium text-primary-700" : "text-gray-900 hover:bg-cream-50"}`}
                      onClick={() => choose(optionValue)}
                    >
                      <span>{option.props.children}</span>
                      {active && <Check aria-hidden="true" className="size-4" />}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </Field>
  );
}
