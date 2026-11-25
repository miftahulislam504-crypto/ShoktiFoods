import { getTranslations } from "next-intl/server";
import { ProductGrid } from "@/components/product/ProductGrid";
import type { ProductCard } from "@/features/catalog/product-card";
import { Link } from "@/i18n/navigation";

/** Curated products marked "featured" in the admin panel. Not drawn when there are none. */
export async function FeaturedProducts({ products }: { products: ProductCard[] }) {
  if (products.length === 0) return null;
  const t = await getTranslations("home");
  return (
    <section aria-labelledby="featured-title" className="mx-auto max-w-[1200px] px-5 pt-12 lg:px-8 lg:pt-16">
      <div className="mb-6 flex items-end justify-between gap-4">
        <h2 id="featured-title" className="text-[22px] font-semibold leading-8 text-heading lg:text-3xl lg:leading-10">{t("featuredTitle")}</h2>
        <Link href="/shop" className="inline-flex min-h-11 items-center font-medium text-primary hover:underline">{t("viewAll")}</Link>
      </div>
      <ProductGrid products={products} />
    </section>
  );
}
