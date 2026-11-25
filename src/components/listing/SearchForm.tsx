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
          className="min-h-11 w-full rounded-control border border-field bg-white px-3 text-base text-heading" />
      </div>
      <Button type="submit" className="w-auto">{t("searchSubmit")}</Button>
    </form>
  );
}
