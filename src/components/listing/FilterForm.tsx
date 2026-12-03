import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/Button";
import { listingQuery, type ListingParams } from "@/features/catalog/listing-params";
import { Link } from "@/i18n/navigation";

interface Props {
  /** Makes field ids unique: the form is rendered twice (sidebar and phone sheet). */
  idPrefix: string;
  action: string;
  basePath: string;
  params: ListingParams;
}

const input = "min-h-11 w-full rounded-control border border-field bg-white px-3.5 text-base text-heading transition-colors hover:border-primary/60";

/** Price range and in-stock filter as a plain GET form: state lives in the URL, works without JavaScript. */
export function FilterForm({ idPrefix, action, basePath, params }: Props) {
  const t = useTranslations("listing");
  const clear = listingQuery(params, { minTaka: null, maxTaka: null, inStock: false, page: 1 });
  return (
    <form method="get" action={action} className="space-y-5">
      {params.q ? <input type="hidden" name="q" value={params.q} /> : null}
      {params.sort !== "featured" ? <input type="hidden" name="sort" value={params.sort} /> : null}
      <fieldset>
        <legend className="mb-2 text-base font-semibold text-heading">{t("priceTitle")}</legend>
        <div className="flex gap-3">
          {(["min", "max"] as const).map((name) => (
            <div key={name} className="flex-1">
              <label htmlFor={`${idPrefix}-${name}`} className="mb-1 block text-sm text-muted">
                {t(name === "min" ? "priceMin" : "priceMax")}
              </label>
              <input id={`${idPrefix}-${name}`} name={name} type="text" inputMode="numeric" pattern="[0-9০-৯]*"
                maxLength={7} autoComplete="off" defaultValue={(name === "min" ? params.minTaka : params.maxTaka) ?? ""}
                className={input} />
            </div>
          ))}
        </div>
      </fieldset>
      <label htmlFor={`${idPrefix}-stock`} className="flex min-h-11 items-center gap-3 text-base text-heading">
        <input id={`${idPrefix}-stock`} name="stock" type="checkbox" value="1" defaultChecked={params.inStock}
          className="h-5 w-5 accent-primary" />
        {t("inStockOnly")}
      </label>
      <div className="flex gap-3">
        <Button type="submit">{t("apply")}</Button>
        <Link href={{ pathname: basePath, query: clear }}
          className="inline-flex min-h-11 items-center justify-center rounded-control border border-line bg-white px-5 text-base text-heading transition-colors hover:bg-soft">
          {t("reset")}
        </Link>
      </div>
    </form>
  );
}
