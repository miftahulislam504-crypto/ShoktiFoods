/** Image picker. The server checks the real file type, size and dimensions; `accept` only helps the picker. */
export function FileField({ name, label, hint, required = false }: { name: string; label: string; hint?: string; required?: boolean }) {
  return (
    <div>
      <label htmlFor={name} className="mb-1.5 block text-sm font-medium text-heading">{label}</label>
      <input
        id={name}
        name={name}
        type="file"
        required={required}
        accept="image/jpeg,image/png,image/webp"
        className="block min-h-11 w-full rounded-control border border-field bg-white px-3 py-2 text-[15px] file:mr-3 file:rounded-control file:border-0 file:bg-soft file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-primary"
      />
      {hint ? <p className="mt-1 text-sm text-muted">{hint}</p> : null}
    </div>
  );
}
