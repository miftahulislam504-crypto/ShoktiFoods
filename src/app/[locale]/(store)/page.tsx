import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { AllProducts } from "@/components/home/AllProducts";
import { Banner } from "@/components/home/Banner";
import { BannerSlider } from "@/components/home/BannerSlider";
import { BrandStory } from "@/components/home/BrandStory";
import { CategoryScroller } from "@/components/home/CategoryScroller";
import { JsonLd } from "@/components/seo/JsonLd";
import { listPublishedCategories } from "@/features/catalog/categories";
import { listProducts } from "@/features/catalog/listing";
import { getBanner, getBanners } from "@/features/content/banners";
import { getBrandStory } from "@/features/content/brand-story";
import { getContactInfo } from "@/features/content/settings";
import { isLocale } from "@/i18n/locales";
import { BRAND_LOGO } from "@/lib/brand-logo";
import { BRAND_ALTERNATE_NAMES, BRAND_NAME } from "@/lib/brand-name";
import { toE164 } from "@/lib/contact";
import { getPublicEnv } from "@/lib/env";
import { organizationLd, websiteLd } from "@/lib/seo/json-ld";
import { pageMetadata } from "@/lib/seo/page-metadata";
import { localeUrl } from "@/lib/seo/urls";

type Props = { params: Promise<{ locale: string }> };

/** The home page lists every product up to this number; a link to the shop covers a bigger catalogue. */
const HOME_PRODUCT_LIMIT = 100;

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
  const [heroes, categories, products, story, campaign, contact] = await Promise.all([
    getBanners("home_hero", locale),
    listPublishedCategories(locale),
    listProducts({ locale, limit: HOME_PRODUCT_LIMIT }),
    getBrandStory(locale),
    getBanner("home_campaign", locale),
    getContactInfo(locale),
  ]);

  // Google wants the site name on the home page of the domain: the root address, not /en or /bn.
  const rootUrl = new URL("/", siteUrl).toString();
  return (
    <>
      {/* The owner removed the visible headline; this heading is for screen readers and search engines only. */}
      <h1 className="sr-only">{t("srHeading")}</h1>

      {heroes.length > 0 ? (
        <div className="mx-auto max-w-[1200px] px-2 pt-3 sm:px-5 lg:px-8 lg:pt-6">
          <BannerSlider banners={heroes} />
        </div>
      ) : null}

      {categories.length > 0 ? (
        <section aria-labelledby="categories-title" className="mx-auto max-w-[1200px] px-2 pt-6 sm:px-4 lg:px-8 lg:pt-12">
          <h2 id="categories-title" className="mb-6 text-center text-[22px] font-medium leading-8 tracking-tight text-heading lg:text-[28px] lg:leading-10">{t("categoriesTitle")}</h2>
          <CategoryScroller categories={categories} />
        </section>
      ) : null}

      <AllProducts products={products.items} total={products.total} />
      {story ? <BrandStory story={story} /> : null}
      {campaign ? <section className="mx-auto mt-12 max-w-[1200px] px-5 lg:mt-16 lg:px-8"><Banner banner={campaign} /></section> : null}

      <JsonLd data={organizationLd({
        name: BRAND_NAME,
        alternateName: BRAND_ALTERNATE_NAMES,
        url: rootUrl,
        logoUrl: new URL(BRAND_LOGO.src, siteUrl).toString(),
        telephone: contact.phone ? toE164(contact.phone) : null,
        address: contact.address,
        sameAs: contact.facebookUrl ? [contact.facebookUrl] : [],
      })} />
      <JsonLd data={websiteLd({
        name: BRAND_NAME,
        alternateName: BRAND_ALTERNATE_NAMES,
        url: rootUrl,
        searchUrlTemplate: `${localeUrl(siteUrl, locale, "/search")}?q={search_term_string}`,
        language: locale,
      })} />
    </>
  );
}
