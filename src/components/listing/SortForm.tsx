import { useTranslations } from "next-intl";
import { SORT_KEYS, type ListingParams } from "@/features/catalog/listing-params";
import { AutoSubmitSelect } from "./AutoSubmitSelect";

const LABEL_KEY = {
  featured: "sortFeatured",
  newest: "sortNewest",
  price_asc: "sortPriceAsc",
  price_desc: "sortPriceDesc",
} as const;

/** Sort control. Keeps the search and filters in hidden fields; the page number is dropped on purpose. */
export function SortForm({ action, params }: { action: string; params: ListingParams }) {
  const t = useTranslations("listing");
  return (
    <form method="get" action={action} className="flex items-center gap-2">
      {params.q ? <input type="hidden" name="q" value={params.q} /> : null}
      {params.minTaka !== null ? <input type="hidden" name="min" value={params.minTaka} /> : null}
      {params.maxTaka !== null ? <input type="hidden" name="max" value={params.maxTaka} /> : null}
      {params.inStock ? <input type="hidden" name="stock" value="1" /> : null}
      <label htmlFor="sort" className="sr-only text-sm text-muted sm:not-sr-only">{t("sortLabel")}</label>
      <AutoSubmitSelect
        id="sort"
        name="sort"
        defaultValue={params.sort}
        options={SORT_KEYS.map((key) => ({ value: key, label: t(LABEL_KEY[key]) }))}
      />
      <noscript>
        <button type="submit" className="min-h-11 rounded-control border border-primary px-3 text-primary">{t("apply")}</button>
      </noscript>
    </form>
  );
}
