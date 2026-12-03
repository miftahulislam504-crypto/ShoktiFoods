import type { ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";

// Same look as Field (components/ui/Field.tsx) for select and textarea.
const control =
  "w-full rounded-control border border-field bg-white px-3.5 text-base text-heading transition-colors duration-150 placeholder:text-muted hover:border-primary/60 aria-[invalid=true]:border-error";

function Wrapper({ label, name, error, children }: { label: string; name: string; error?: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={name} className="mb-1.5 block text-sm font-medium text-heading">{label}</label>
      {children}
      {error ? <p id={`${name}-error`} className="mt-1 text-sm text-error">{error}</p> : null}
    </div>
  );
}

export function SelectField({ label, name, error, options, placeholder, ...select }: SelectHTMLAttributes<HTMLSelectElement> & {
  label: string; name: string; error?: string; options: { value: string; label: string }[]; placeholder: string;
}) {
  return (
    <Wrapper label={label} name={name} error={error}>
      <select id={name} name={name} aria-invalid={error ? true : undefined} aria-describedby={error ? `${name}-error` : undefined}
        className={`${control} min-h-11`} {...select}>
        <option value="">{placeholder}</option>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </Wrapper>
  );
}

export function TextAreaField({ label, name, error, ...area }: TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string; name: string; error?: string }) {
  return (
    <Wrapper label={label} name={name} error={error}>
      <textarea id={name} name={name} aria-invalid={error ? true : undefined} aria-describedby={error ? `${name}-error` : undefined}
        className={`${control} py-2`} {...area} />
    </Wrapper>
  );
}
