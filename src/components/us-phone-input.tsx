"use client";

import { useState } from "react";
import { formatUsPhoneDisplay, formatUsPhoneInput } from "@/lib/phone";

// US phone field with a fixed "+1" prefix and (XXX) XXX-XXXX formatting as you type.
// The server normalizes whatever is submitted to E.164 with normalizeUsPhoneToE164.
export default function UsPhoneInput({
  id,
  name,
  defaultValue,
  value: controlledValue,
  onValueChange,
  required,
  className = "",
  inputClassName = "",
}: {
  id?: string;
  name?: string;
  defaultValue?: string;
  value?: string;
  onValueChange?: (value: string) => void;
  required?: boolean;
  className?: string;
  inputClassName?: string;
}) {
  const [internal, setInternal] = useState(() =>
    formatUsPhoneDisplay(defaultValue),
  );
  const value = controlledValue ?? internal;

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const raw = e.target.value;
    // While deleting, keep exactly what's there so backspacing over ")" or "-" isn't undone by reformatting.
    const deleting = (e.nativeEvent as InputEvent).inputType?.startsWith(
      "delete",
    );
    const next = deleting ? raw : formatUsPhoneInput(raw);
    setInternal(next);
    onValueChange?.(next);
  }

  return (
    <div
      className={`flex min-h-12 items-stretch overflow-hidden rounded-lg border border-ink/20 bg-cream focus-within:border-clay ${className}`}
    >
      <span
        className="flex shrink-0 items-center gap-1.5 border-r border-ink/10 px-3 text-base text-muted select-none"
        aria-hidden
      >
        <span>🇺🇸</span>+1
      </span>
      <input
        id={id}
        name={name}
        type="tel"
        inputMode="tel"
        autoComplete="tel-national"
        required={required}
        value={value}
        onChange={handleChange}
        placeholder="(555) 234-5678"
        aria-label="US phone number"
        maxLength={18}
        className={`min-w-0 flex-1 bg-transparent px-3 py-2.5 text-base outline-none ${inputClassName}`}
      />
    </div>
  );
}
