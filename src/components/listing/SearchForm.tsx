import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/Button";

/** Plain GET search box: works without JavaScript. The text goes to ?q= on the search page. */
export function SearchForm({ action, defaultValue }: { action: string; defaultValue: string }) {
  const t = useTranslations("listing");
  return (
    <form method="get" action={action} role="search" className="flex gap-2">
      <div className="flex-1">
        <label htmlFor="search-q" className="sr-only">{t("searchLabel")}</label>
        <input id="search-q" name="q" type="search" defaultValue={defaultValue} maxLength={60}
          placeholder={t("searchPlaceholder")} autoComplete="off"
          className="min-h-12 w-full rounded-control border border-field bg-white px-4 text-base text-heading shadow-card transition-colors placeholder:text-muted hover:border-primary/60" />
      </div>
      <Button type="submit" className="min-h-12 w-auto px-6">{t("searchSubmit")}</Button>
    </form>
  );
}
