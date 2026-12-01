import { getTranslations } from "next-intl/server";
import { Breadcrumbs, type BreadcrumbItem } from "@/components/layout/Breadcrumbs";
import { ProductGrid } from "@/components/product/ProductGrid";
import type { CategoryCard } from "@/features/catalog/categories";
import { listProducts } from "@/features/catalog/listing";
import { hasRefinements, listingQuery, totalPages, type ListingParams } from "@/features/catalog/listing-params";
import type { Locale } from "@/i18n/locales";
import { getPathname, Link, redirect } from "@/i18n/navigation";
import { ActiveFilters } from "./ActiveFilters";
import { CategoryNav } from "./CategoryNav";
import { EmptyState } from "./EmptyState";
import { FilterForm } from "./FilterForm";
import { FilterSheet } from "./FilterSheet";
import { Pagination } from "./Pagination";
import { SearchForm } from "./SearchForm";
import { SortForm } from "./SortForm";

interface Props {
  locale: Locale;
  /** Path without the language prefix: "/shop", "/search" or "/categories/honey". */
  basePath: string;
  params: ListingParams;
  title: string;
  intro?: string | null;
  crumbs: BreadcrumbItem[];
  categories: CategoryCard[];
  /** Set on a category page; the list is limited to this category. */
  categorySlug?: string;
  withSearchBox?: boolean;
}

/** Shared by the shop, category and search pages: heading, sort, filters, chips, grid and pagination. */
export async function ListingView({ locale, basePath, params, title, intro, crumbs, categories, categorySlug, withSearchBox }: Props) {
  const t = await getTranslations("listing");
  const { items, total } = await listProducts({ locale, categorySlug, params });
  const pages = totalPages(total);
  if (params.page > pages) redirect({ href: { pathname: basePath, query: listingQuery(params, { page: pages }) }, locale });

  const action = getPathname({ href: basePath, locale });
  const refined = hasRefinements(params);
  const filterPanel = (idPrefix: string) => (
    <>
      <CategoryNav categories={categories} activeSlug={categorySlug} />
      <FilterForm idPrefix={idPrefix} action={action} basePath={basePath} params={params} />
    </>
  );

  return (
    <div className="mx-auto max-w-[1200px] px-2.5 pb-16 pt-4 sm:px-5 lg:px-8">
      <Breadcrumbs items={crumbs} />
      <header className="py-4">
        <h1 className="text-[28px] font-semibold leading-[38px] text-heading lg:text-4xl lg:leading-[46px]">{title}</h1>
        {intro ? <p className="mt-1.5 max-w-3xl text-[15px] leading-7 lg:text-base">{intro}</p> : null}
        {withSearchBox ? <div className="mt-4 max-w-xl"><SearchForm action={action} defaultValue={params.q} /></div> : null}
      </header>

      <div className="flex flex-wrap items-center justify-between gap-3 border-y border-line py-2.5">
        <FilterSheet>{filterPanel("sheet")}</FilterSheet>
        <p className="order-last w-full text-sm text-muted sm:order-none sm:w-auto" aria-live="polite">{t("count", { count: total })}</p>
        <SortForm action={action} params={params} />
      </div>
      <div className="mt-3"><ActiveFilters basePath={basePath} params={params} /></div>

      <div className="mt-5 lg:grid lg:grid-cols-[260px_1fr] lg:gap-8">
        <aside className="hidden lg:block">{filterPanel("side")}</aside>
        <div>
          {items.length > 0 ? (
            <ProductGrid products={items} withSidebar />
          ) : refined ? (
            <EmptyState title={t("noResultsTitle")} text={t("noResultsText")}>
              <Link href={basePath} className="inline-flex min-h-11 items-center rounded-control border border-primary px-5 font-medium text-primary hover:bg-soft">
                {t("clearAll")}
              </Link>
            </EmptyState>
          ) : (
            <EmptyState title={t("emptyTitle")} text={t("emptyText")}>
              <Link href="/categories" className="inline-flex min-h-11 items-center rounded-control border border-primary px-5 font-medium text-primary hover:bg-soft">
                {t("categoriesTitle")}
              </Link>
            </EmptyState>
          )}
          <Pagination basePath={basePath} params={params} pages={pages} />
        </div>
      </div>
    </div>
  );
}
