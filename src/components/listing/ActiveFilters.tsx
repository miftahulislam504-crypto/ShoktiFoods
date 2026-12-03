import { useLocale, useTranslations } from "next-intl";
import { CloseIcon } from "@/components/layout/Icons";
import { listingQuery, type ListingParams } from "@/features/catalog/listing-params";
import type { Locale } from "@/i18n/locales";
import { Link } from "@/i18n/navigation";
import { formatTaka } from "@/lib/format";

/** Chips for the filters in use. Each chip links to the same list without that filter. */
export function ActiveFilters({ basePath, params }: { basePath: string; params: ListingParams }) {
  const t = useTranslations("listing");
  const locale = useLocale() as Locale;
  const { minTaka: min, maxTaka: max } = params;
  const taka = (value: number) => formatTaka(value * 100, locale);

  const chips: { label: string; without: Partial<ListingParams> }[] = [];
  if (params.q) chips.push({ label: t("chipQuery", { q: params.q }), without: { q: "" } });
  if (min !== null && max !== null) chips.push({ label: t("chipPriceRange", { min: taka(min), max: taka(max) }), without: { minTaka: null, maxTaka: null } });
  else if (min !== null) chips.push({ label: t("chipPriceMin", { min: taka(min) }), without: { minTaka: null } });
  else if (max !== null) chips.push({ label: t("chipPriceMax", { max: taka(max) }), without: { maxTaka: null } });
  if (params.inStock) chips.push({ label: t("chipInStock"), without: { inStock: false } });
  if (chips.length === 0) return null;

  return (
    <ul aria-label={t("activeFilters")} className="flex flex-wrap items-center gap-2">
      {chips.map((chip) => (
        <li key={chip.label}>
          <Link href={{ pathname: basePath, query: listingQuery(params, { ...chip.without, page: 1 }) }}
            aria-label={t("removeFilter", { label: chip.label })}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-line bg-soft px-3.5 text-sm text-heading transition-colors hover:border-primary hover:bg-primary hover:text-white">
            {chip.label}
            <CloseIcon className="h-4 w-4" />
          </Link>
        </li>
      ))}
    </ul>
  );
}
