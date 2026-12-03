"use client";

import type { SelectHTMLAttributes } from "react";

interface Props extends SelectHTMLAttributes<HTMLSelectElement> {
  options: { value: string; label: string }[];
}

/** A select that sends its form as soon as the choice changes. Without JavaScript the form's own button is used. */
export function AutoSubmitSelect({ options, ...props }: Props) {
  return (
    <select
      {...props}
      onChange={(event) => event.currentTarget.form?.requestSubmit()}
      className="min-h-11 rounded-control border border-field bg-white px-3 text-base text-heading transition-colors hover:border-primary/60"
    >
      {options.map((option) => (
        <option key={option.value} value={option.value}>{option.label}</option>
      ))}
    </select>
  );
}
