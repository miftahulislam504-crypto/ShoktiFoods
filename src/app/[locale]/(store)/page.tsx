import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Banner } from "@/components/home/Banner";
import { BrandStory } from "@/components/home/BrandStory";
import { CategoryGrid } from "@/components/home/CategorySection";
import { FeaturedProducts } from "@/components/home/FeaturedProducts";
import { JsonLd } from "@/components/seo/JsonLd";
import { listPublishedCategories } from "@/features/catalog/categories";
import { listProducts } from "@/features/catalog/listing";
import { getBanner } from "@/features/content/banners";
import { getBrandLogo } from "@/features/content/brand";
import { getBrandStory } from "@/features/content/brand-story";
import { getContactInfo } from "@/features/content/settings";
import { isLocale } from "@/i18n/locales";
import { toE164 } from "@/lib/contact";
import { getPublicEnv } from "@/lib/env";
import { organizationLd, websiteLd } from "@/lib/seo/json-ld";
import { pageMetadata } from "@/lib/seo/page-metadata";
import { localeUrl } from "@/lib/seo/urls";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = await getTranslations({ locale, namespace: "home" });
  const meta = await getTranslations({ locale, namespace: "meta" });
  const title = t("srHeading");
  return {
    ...pageMetadata({ siteUrl: getPublicEnv().NEXT_PUBLIC_SITE_URL, locale, path: "/", title, description: meta("description") }),
    title: { absolute: title },
  };
}

export default async function HomePage({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) return null;
  setRequestLocale(locale);

  const t = await getTranslations({ locale, namespace: "home" });
  const siteUrl = getPublicEnv().NEXT_PUBLIC_SITE_URL;
  const [hero, categories, featured, story, campaign, logo, contact] = await Promise.all([
    getBanner("home_hero", locale),
    listPublishedCategories(locale),
    listProducts({ locale, featuredOnly: true, limit: 8 }),
    getBrandStory(locale),
    getBanner("home_campaign", locale),
    getBrandLogo(locale),
    getContactInfo(locale),
  ]);

  const homeUrl = localeUrl(siteUrl, locale, "/");
  return (
    <>
      {/* The owner removed the visible headline; this heading is for screen readers and search engines only. */}
      <h1 className="sr-only">{t("srHeading")}</h1>

      {hero ? (
        <section className="mx-auto max-w-[1200px] px-5 pt-6 lg:px-8">
          <Banner banner={hero} priority />
        </section>
      ) : null}

      {categories.length > 0 ? (
        <section aria-labelledby="categories-title" className="mx-auto max-w-[1200px] px-5 pt-8 lg:px-8 lg:pt-10">
          <h2 id="categories-title" className="mb-5 text-[22px] font-semibold leading-8 text-heading lg:text-3xl lg:leading-10">{t("categoriesTitle")}</h2>
          <CategoryGrid categories={categories} />
        </section>
      ) : null}

      <FeaturedProducts products={featured.items} />
      {story ? <BrandStory story={story} /> : null}
      {campaign ? <section className="mx-auto mt-12 max-w-[1200px] px-5 lg:mt-16 lg:px-8"><Banner banner={campaign} /></section> : null}

      <JsonLd data={organizationLd({
        name: "ShoktiFoods",
        url: homeUrl,
        logoUrl: logo?.src ?? null,
        telephone: contact.phone ? toE164(contact.phone) : null,
        address: contact.address,
        sameAs: contact.facebookUrl ? [contact.facebookUrl] : [],
      })} />
      <JsonLd data={websiteLd({
        name: "ShoktiFoods",
        url: homeUrl,
        searchUrlTemplate: `${localeUrl(siteUrl, locale, "/search")}?q={search_term_string}`,
        language: locale,
      })} />
    </>
  );
}
