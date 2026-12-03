import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { EmptyState } from "@/components/listing/EmptyState";
import { ProductGrid } from "@/components/product/ProductGrid";
import { listWishlistProducts } from "@/features/wishlist/load";
import { readWishlist } from "@/features/wishlist/store";
import { isLocale } from "@/i18n/locales";
import { Link } from "@/i18n/navigation";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = await getTranslations({ locale, namespace: "wishlist" });
  return { title: t("title"), robots: { index: false, follow: false } };
}

export default async function WishlistPage({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) return null;
  setRequestLocale(locale);
  const [t, ids] = await Promise.all([getTranslations("wishlist"), readWishlist()]);
  const products = await listWishlistProducts(ids, locale);
  const unavailable = ids.length - products.length;

  return (
    <div className="sf-container pb-16 pt-6">
      <h1 className="text-[28px] font-semibold leading-10 tracking-tight text-heading lg:text-[36px]">{t("title")}</h1>
      {products.length > 0 ? <p className="mt-1 text-[15px]">{t("count", { count: products.length })}</p> : null}
      {unavailable > 0 ? <p role="status" className="mt-4 rounded-control bg-soft px-3.5 py-2.5 text-sm text-heading">{t("removedNotice")}</p> : null}

      {products.length === 0 ? (
        <EmptyState title={t("empty")} text={t("emptyText")}>
          <Link href="/shop" className="inline-flex min-h-11 items-center rounded-control border border-primary bg-white px-5 font-medium text-primary transition-colors hover:bg-soft">{t("browse")}</Link>
        </EmptyState>
      ) : (
        <div className="mt-6"><ProductGrid products={products} /></div>
      )}
      <p className="mt-8 text-sm text-muted">{t("deviceNote")}</p>
    </div>
  );
}
