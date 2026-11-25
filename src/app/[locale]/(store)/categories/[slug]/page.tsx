import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ListingView } from "@/components/listing/ListingView";
import { JsonLd } from "@/components/seo/JsonLd";
import { listPublishedCategories } from "@/features/catalog/categories";
import { getCategoryPage } from "@/features/catalog/category-page";
import { redirectIfRenamed } from "@/features/catalog/redirects";
import { listingSeo } from "@/features/catalog/listing-seo";
import { parseListingParams } from "@/features/catalog/listing-params";
import { isLocale } from "@/i18n/locales";
import { getPublicEnv } from "@/lib/env";
import { breadcrumbLd } from "@/lib/seo/json-ld";
import { pageMetadata } from "@/lib/seo/page-metadata";
import { isValidSlug, localeUrl } from "@/lib/seo/urls";

type Props = {
  params: Promise<{ locale: string; slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale) || !isValidSlug(slug)) return {};
  const category = await getCategoryPage(slug, locale);
  if (!category) return {};
  const siteUrl = getPublicEnv().NEXT_PUBLIC_SITE_URL;
  const path = `/categories/${slug}`;
  return {
    ...pageMetadata({
      siteUrl, locale, path,
      title: category.seoTitle ?? category.name,
      description: category.seoDescription ?? category.description,
      image: category.image,
    }),
    ...listingSeo(siteUrl, locale, path, parseListingParams(await searchParams)),
  };
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { locale, slug } = await params;
  if (!isLocale(locale) || !isValidSlug(slug)) notFound();
  setRequestLocale(locale);
  const category = await getCategoryPage(slug, locale);
  if (!category) {
    await redirectIfRenamed("category", slug, locale);
    notFound();
  }

  const [nav, categories] = await Promise.all([getTranslations("nav"), listPublishedCategories(locale)]);
  const siteUrl = getPublicEnv().NEXT_PUBLIC_SITE_URL;
  const path = `/categories/${slug}`;

  return (
    <>
      <ListingView
        locale={locale}
        basePath={path}
        params={parseListingParams(await searchParams)}
        title={category.name}
        intro={category.description}
        crumbs={[{ label: nav("home"), href: "/" }, { label: category.name }]}
        categories={categories}
        categorySlug={slug}
      />
      <JsonLd data={breadcrumbLd([
        { name: nav("home"), url: localeUrl(siteUrl, locale, "/") },
        { name: category.name, url: localeUrl(siteUrl, locale, path) },
      ])} />
    </>
  );
}
