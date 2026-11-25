import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { JsonLd } from "@/components/seo/JsonLd";
import { ListingView } from "@/components/listing/ListingView";
import { listPublishedCategories } from "@/features/catalog/categories";
import { listingSeo } from "@/features/catalog/listing-seo";
import { parseListingParams } from "@/features/catalog/listing-params";
import { isLocale } from "@/i18n/locales";
import { getPublicEnv } from "@/lib/env";
import { breadcrumbLd } from "@/lib/seo/json-ld";
import { pageMetadata } from "@/lib/seo/page-metadata";
import { localeUrl } from "@/lib/seo/urls";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = await getTranslations({ locale, namespace: "listing" });
  const siteUrl = getPublicEnv().NEXT_PUBLIC_SITE_URL;
  return {
    ...pageMetadata({ siteUrl, locale, path: "/shop", title: t("shopTitle"), description: t("shopIntro") }),
    ...listingSeo(siteUrl, locale, "/shop", parseListingParams(await searchParams)),
  };
}

export default async function ShopPage({ params, searchParams }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) return null;
  setRequestLocale(locale);
  const [t, nav, categories] = await Promise.all([
    getTranslations("listing"),
    getTranslations("nav"),
    listPublishedCategories(locale),
  ]);
  const siteUrl = getPublicEnv().NEXT_PUBLIC_SITE_URL;

  return (
    <>
      <ListingView
        locale={locale}
        basePath="/shop"
        params={parseListingParams(await searchParams)}
        title={t("shopTitle")}
        intro={t("shopIntro")}
        crumbs={[{ label: nav("home"), href: "/" }, { label: t("shopTitle") }]}
        categories={categories}
      />
      <JsonLd data={breadcrumbLd([
        { name: nav("home"), url: localeUrl(siteUrl, locale, "/") },
        { name: t("shopTitle"), url: localeUrl(siteUrl, locale, "/shop") },
      ])} />
    </>
  );
}
