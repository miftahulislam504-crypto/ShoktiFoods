import { useLocale, useTranslations } from "next-intl";
import { ChevronLeftIcon, ChevronRightIcon } from "@/components/layout/Icons";
import { listingQuery, type ListingParams } from "@/features/catalog/listing-params";
import { pageWindow } from "@/features/catalog/pagination";
import type { Locale } from "@/i18n/locales";
import { Link } from "@/i18n/navigation";
import { formatNumber } from "@/lib/format";

const box = "inline-flex min-h-11 min-w-11 items-center justify-center rounded-control border px-3 text-base transition-colors";

/** Real links (crawlable page URLs), not infinite scroll. Page 1 links to the clean URL. */
export function Pagination({ basePath, params, pages }: { basePath: string; params: ListingParams; pages: number }) {
  const t = useTranslations("listing");
  const locale = useLocale() as Locale;
  if (pages <= 1) return null;
  const href = (page: number) => ({ pathname: basePath, query: listingQuery(params, { page }) });

  return (
    <nav aria-label={t("pagination")} className="flex flex-wrap items-center justify-center gap-2 pt-8">
      {params.page > 1 ? (
        <Link href={href(params.page - 1)} aria-label={t("prev")} className={`${box} border-line bg-white text-primary hover:border-primary hover:bg-soft`}>
          <ChevronLeftIcon className="h-5 w-5" />
        </Link>
      ) : null}
      {pageWindow(params.page, pages).map((item, index) =>
        item === "gap" ? (
          <span key={`gap-${index}`} aria-hidden="true" className="px-1 text-muted">...</span>
        ) : (
          <Link key={item} href={href(item)} aria-label={t("goToPage", { page: item })}
            aria-current={item === params.page ? "page" : undefined}
            className={`${box} ${item === params.page ? "border-primary bg-primary text-white" : "border-line bg-white text-heading hover:border-primary hover:bg-soft"}`}>
            {formatNumber(item, locale)}
          </Link>
        ),
      )}
      {params.page < pages ? (
        <Link href={href(params.page + 1)} aria-label={t("next")} className={`${box} border-line bg-white text-primary hover:border-primary hover:bg-soft`}>
          <ChevronRightIcon className="h-5 w-5" />
        </Link>
      ) : null}
    </nav>
  );
}
