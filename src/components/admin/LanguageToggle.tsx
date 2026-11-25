import { setAdminLanguageAction } from "@/features/admin/lang-action";
import type { Locale } from "@/i18n/locales";

/** Two small buttons that set the admin language cookie. Works without JavaScript. */
export function LanguageToggle({ current, label }: { current: Locale; label: string }) {
  return (
    <form action={setAdminLanguageAction} className="flex items-center gap-1" aria-label={label}>
      {(["en", "bn"] as const).map((lang) => (
        <button
          key={lang}
          type="submit"
          name="lang"
          value={lang}
          aria-pressed={current === lang}
          className={`inline-flex min-h-9 items-center rounded-control px-2.5 text-sm font-medium ${
            current === lang ? "bg-soft text-primary" : "text-body hover:text-heading"
          }`}
        >
          {lang === "en" ? "English" : "বাংলা"}
        </button>
      ))}
    </form>
  );
}
