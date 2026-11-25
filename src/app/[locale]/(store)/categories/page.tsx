import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { CategoryGrid } from "@/components/home/CategorySection";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { listPublishedCategories } from "@/features/catalog/categories";
import { isLocale } from "@/i18n/locales";
import { getPublicEnv } from "@/lib/env";
import { pageMetadata } from "@/lib/seo/page-metadata";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = await getTranslations({ locale, namespace: "listing" });
  return pageMetadata({ siteUrl: getPublicEnv().NEXT_PUBLIC_SITE_URL, locale, path: "/categories", title: t("categoriesTitle"), description: t("shopIntro") });
}

export default async function CategoriesPage({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) return null;
  setRequestLocale(locale);
  const [t, home, categories] = await Promise.all([
    getTranslations("listing"),
    getTranslations("home"),
    listPublishedCategories(locale),
  ]);
  const nav = await getTranslations("nav");

  return (
    <div className="mx-auto max-w-[1200px] px-5 pb-16 pt-4 lg:px-8">
      <Breadcrumbs items={[{ label: nav("home"), href: "/" }, { label: t("categoriesTitle") }]} />
      <h1 className="py-4 text-[28px] font-semibold leading-[38px] text-heading lg:text-4xl lg:leading-[46px]">{t("categoriesTitle")}</h1>
      {categories.length > 0 ? <CategoryGrid categories={categories} /> : <p>{home("noCategories")}</p>}
    </div>
  );
}
