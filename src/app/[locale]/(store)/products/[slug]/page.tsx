import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { Gallery } from "@/components/product/Gallery";
import { InfoRows } from "@/components/product/InfoRows";
import { ProductGrid } from "@/components/product/ProductGrid";
import { ProductSections } from "@/components/product/ProductSections";
import { PurchasePanel } from "@/components/product/PurchasePanel";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { WishlistButton } from "@/components/wishlist/WishlistButton";
import { JsonLd } from "@/components/seo/JsonLd";
import { listProducts } from "@/features/catalog/listing";
import { getProductDetail } from "@/features/catalog/product";
import { redirectIfRenamed } from "@/features/catalog/redirects";
import { getContactInfo, getDeliveryInfo, getPaymentWallets } from "@/features/content/settings";
import { isLocale } from "@/i18n/locales";
import { Link } from "@/i18n/navigation";
import { formatPhone, toE164 } from "@/lib/contact";
import { BRAND_NAME } from "@/lib/brand-name";
import { getPublicEnv } from "@/lib/env";
import { breadcrumbLd } from "@/lib/seo/json-ld";
import { pageMetadata } from "@/lib/seo/page-metadata";
import { productLd } from "@/lib/seo/product-ld";
import { isValidSlug, localeUrl } from "@/lib/seo/urls";

type Props = { params: Promise<{ locale: string; slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale) || !isValidSlug(slug)) return {};
  const product = await getProductDetail(slug, locale);
  if (!product) return {};
  return pageMetadata({
    siteUrl: getPublicEnv().NEXT_PUBLIC_SITE_URL,
    locale,
    path: `/products/${slug}`,
    title: product.seoTitle ?? product.name,
    description: product.seoDescription ?? product.summary,
    image: product.images[0] ?? null,
  });
}

export default async function ProductPage({ params }: Props) {
  const { locale, slug } = await params;
  if (!isLocale(locale) || !isValidSlug(slug)) notFound();
  setRequestLocale(locale);
  const product = await getProductDetail(slug, locale);
  if (!product) {
    await redirectIfRenamed("product", slug, locale);
    notFound();
  }

  const [t, nav, related, delivery, wallets, contact] = await Promise.all([
    getTranslations("product"),
    getTranslations("nav"),
    listProducts({ locale, categorySlug: product.category.slug, excludeProductId: product.id, limit: 4 }),
    getDeliveryInfo(),
    getPaymentWallets(),
    getContactInfo(locale),
  ]);

  const siteUrl = getPublicEnv().NEXT_PUBLIC_SITE_URL;
  const url = localeUrl(siteUrl, locale, `/products/${slug}`);
  const categoryPath = `/categories/${product.category.slug}`;
  const e164 = contact.phone ? toE164(contact.phone) : null;

  return (
    <div className="sf-container pb-16 pt-4">
      <Breadcrumbs items={[
        { label: nav("home"), href: "/" },
        { label: product.category.name, href: categoryPath },
        { label: product.name },
      ]} />

      <div className="mt-4 grid gap-6 lg:grid-cols-2 lg:gap-10">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <Gallery images={product.images} name={product.name} />
        </div>
        <div>
          <div className="sf-surface p-5 sm:p-6 lg:p-8">
            <Link href={categoryPath} className="text-sm font-medium text-primary underline-offset-4 hover:underline">{product.category.name}</Link>
            <h1 className="mt-1 text-[26px] font-semibold leading-[34px] tracking-tight text-heading lg:text-[32px] lg:leading-[42px]">{product.name}</h1>
            {product.summary ? <p className="mt-2 text-[15px] leading-7">{product.summary}</p> : null}
            <div className="mt-4">
              <PurchasePanel
                variants={product.variants}
                phoneText={contact.phone ? formatPhone(contact.phone, locale) : null}
                phoneHref={e164 ? `tel:${e164}` : null}
              />
              <div className="mt-2"><WishlistButton productId={product.id} name={product.name} variant="text" /></div>
            </div>
          </div>
          <InfoRows delivery={delivery} wallets={wallets} />
          <ProductSections description={product.description} origin={product.origin}
            ingredients={product.ingredients} storage={product.storage} attributes={product.attributes} />
        </div>
      </div>

      {related.items.length > 0 ? (
        <section aria-labelledby="related-title" className="mt-14 lg:mt-20">
          <SectionHeader id="related-title" title={t("related")} />
          <ProductGrid products={related.items} />
        </section>
      ) : null}

      <JsonLd data={breadcrumbLd([
        { name: nav("home"), url: localeUrl(siteUrl, locale, "/") },
        { name: product.category.name, url: localeUrl(siteUrl, locale, categoryPath) },
        { name: product.name, url },
      ])} />
      <JsonLd data={productLd({
        name: product.name,
        description: product.summary ?? product.description?.slice(0, 300) ?? null,
        url,
        images: product.images.map((image) => image.src),
        brand: BRAND_NAME,
        variants: product.variants.map((v) => ({ sku: v.sku, label: v.label, priceMinor: v.priceMinor, inStock: v.inStock })),
      })} />
    </div>
  );
}
