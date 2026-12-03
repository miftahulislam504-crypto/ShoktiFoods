import { getTranslations } from "next-intl/server";
import { Breadcrumbs, type BreadcrumbItem } from "@/components/layout/Breadcrumbs";
import { ProductGrid } from "@/components/product/ProductGrid";
import type { CategoryCard } from "@/features/catalog/categories";
import { listProducts } from "@/features/catalog/listing";
import { hasRefinements, listingQuery, totalPages, type ListingParams } from "@/features/catalog/listing-params";
import type { Locale } from "@/i18n/locales";
import { getPathname, Link, redirect } from "@/i18n/navigation";
import { ActiveFilters } from "./ActiveFilters";
import { CategoryChips } from "./CategoryChips";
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

  const button = "inline-flex min-h-11 items-center rounded-control border border-primary bg-white px-5 font-medium text-primary transition-colors hover:bg-soft";
  return (
    <div className="sf-container pb-16 pt-4">
      <Breadcrumbs items={crumbs} />
      <header className="sf-hero mt-3 rounded-3xl border border-line px-5 py-6 sm:px-8 lg:px-10 lg:py-9">
        <h1 className="text-[28px] font-semibold leading-[38px] tracking-tight text-heading lg:text-[38px] lg:leading-[48px]">{title}</h1>
        {intro ? <p className="mt-2 max-w-3xl text-[15px] leading-7 lg:text-base">{intro}</p> : null}
        {withSearchBox ? <div className="mt-5 max-w-xl"><SearchForm action={action} defaultValue={params.q} /></div> : null}
      </header>

      {withSearchBox ? null : <div className="mt-4"><CategoryChips categories={categories} activeSlug={categorySlug} /></div>}

      <div className="sf-surface mt-4 flex flex-wrap items-center justify-between gap-3 px-3 py-2.5 sm:px-4">
        <FilterSheet>{filterPanel("sheet")}</FilterSheet>
        <p className="order-last w-full text-sm text-muted sm:order-none sm:w-auto" aria-live="polite">{t("count", { count: total })}</p>
        <SortForm action={action} params={params} />
      </div>
      <div className="mt-3"><ActiveFilters basePath={basePath} params={params} /></div>

      <div className="mt-5 lg:grid lg:grid-cols-[260px_1fr] lg:items-start lg:gap-8">
        <aside className="sf-surface hidden p-5 lg:sticky lg:top-24 lg:block lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto">{filterPanel("side")}</aside>
        <div>
          {items.length > 0 ? (
            <ProductGrid products={items} withSidebar />
          ) : refined ? (
            <EmptyState title={t("noResultsTitle")} text={t("noResultsText")}>
              <Link href={basePath} className={button}>{t("clearAll")}</Link>
            </EmptyState>
          ) : (
            <EmptyState title={t("emptyTitle")} text={t("emptyText")}>
              <Link href="/categories" className={button}>{t("categoriesTitle")}</Link>
            </EmptyState>
          )}
          <Pagination basePath={basePath} params={params} pages={pages} />
        </div>
      </div>
    </div>
  );
}
