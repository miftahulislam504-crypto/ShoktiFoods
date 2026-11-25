import { Field } from "@/components/ui/Field";
import { TextAreaField } from "@/components/ui/FieldControls";
import { adminT } from "@/features/admin/lang";

/** Bengali and English inputs side by side: fields `<name>_bn` and `<name>_en`, filled from a database row. */
export async function BilingualField({ name, label, values, area = false, rows = 4, required = false, maxLength }: {
  name: string;
  label: string;
  values?: Record<string, unknown> | null;
  area?: boolean;
  rows?: number;
  required?: boolean;
  maxLength?: number;
}) {
  const { t } = await adminT("admin");
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {(["bn", "en"] as const).map((lang) => {
        const fieldName = `${name}_${lang}`;
        const common = {
          name: fieldName,
          label: `${label} (${t(`lang.${lang}`)})`,
          defaultValue: String(values?.[fieldName] ?? ""),
          lang,
          required,
          maxLength,
        };
        return area ? <TextAreaField key={lang} rows={rows} {...common} /> : <Field key={lang} {...common} />;
      })}
    </div>
  );
}

export function CheckField({ name, label, checked }: { name: string; label: string; checked?: boolean }) {
  return (
    <label className="flex min-h-11 items-center gap-2 text-[15px] text-heading">
      <input type="checkbox" name={name} defaultChecked={checked} className="h-5 w-5 accent-primary" />
      {label}
    </label>
  );
}
