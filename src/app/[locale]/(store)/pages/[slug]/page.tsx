import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Markdown } from "@/components/content/Markdown";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { getContentPage } from "@/features/content/pages";
import { redirectIfRenamed } from "@/features/catalog/redirects";
import { isLocale } from "@/i18n/locales";
import { getPublicEnv } from "@/lib/env";
import { pageMetadata } from "@/lib/seo/page-metadata";
import { isValidSlug } from "@/lib/seo/urls";

type Props = { params: Promise<{ locale: string; slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale) || !isValidSlug(slug)) return {};
  const page = await getContentPage(slug, locale);
  if (!page) return {};
  return pageMetadata({
    siteUrl: getPublicEnv().NEXT_PUBLIC_SITE_URL, locale, path: `/pages/${slug}`,
    title: page.title, description: page.seoDescription,
  });
}

/** Policy and information pages (privacy, terms, delivery, return and refund, about). Drafts are hidden by the database, so they return 404. */
export default async function ContentPage({ params }: Props) {
  const { locale, slug } = await params;
  if (!isLocale(locale) || !isValidSlug(slug)) notFound();
  setRequestLocale(locale);
  const page = await getContentPage(slug, locale);
  if (!page) {
    await redirectIfRenamed("page", slug, locale);
    notFound();
  }
  const nav = await getTranslations("nav");

  return (
    <article className="mx-auto max-w-3xl px-5 pb-16 pt-4 lg:px-8">
      <Breadcrumbs items={[{ label: nav("home"), href: "/" }, { label: page.title }]} />
      <h1 className="py-4 text-[28px] font-semibold leading-[38px] text-heading lg:text-4xl lg:leading-[46px]">{page.title}</h1>
      <Markdown source={page.body} />
    </article>
  );
}
