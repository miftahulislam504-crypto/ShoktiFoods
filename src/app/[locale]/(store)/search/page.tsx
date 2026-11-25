import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ListingView } from "@/components/listing/ListingView";
import { listPublishedCategories } from "@/features/catalog/categories";
import { parseListingParams } from "@/features/catalog/listing-params";
import { isLocale } from "@/i18n/locales";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

// Search result pages are not indexed: they are endless variations of the same catalog.
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = await getTranslations({ locale, namespace: "listing" });
  return { title: t("searchTitle"), robots: { index: false, follow: true } };
}

export default async function SearchPage({ params, searchParams }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) return null;
  setRequestLocale(locale);
  const [t, nav, categories] = await Promise.all([
    getTranslations("listing"),
    getTranslations("nav"),
    listPublishedCategories(locale),
  ]);
  const listing = parseListingParams(await searchParams);

  return (
    <ListingView
      locale={locale}
      basePath="/search"
      params={listing}
      title={listing.q ? t("resultsFor", { q: listing.q }) : t("searchTitle")}
      crumbs={[{ label: nav("home"), href: "/" }, { label: t("searchTitle") }]}
      categories={categories}
      withSearchBox
    />
  );
}
