import { getTranslations } from "next-intl/server";
import { ProductGrid } from "@/components/product/ProductGrid";
import type { ProductCard } from "@/features/catalog/product-card";
import { Link } from "@/i18n/navigation";

/** Every published product, featured ones first (see listProducts). Not drawn when the shop has no products yet. */
export async function AllProducts({ products, total }: { products: ProductCard[]; total: number }) {
  if (products.length === 0) return null;
  const t = await getTranslations("home");
  return (
    <section aria-labelledby="products-title" className="mx-auto max-w-[1200px] px-2.5 pt-8 sm:px-4 lg:px-8 lg:pt-14">
      <h2 id="products-title" className="mb-6 text-center text-[22px] font-medium leading-8 tracking-tight text-heading lg:text-[28px] lg:leading-10">{t("allProductsTitle")}</h2>
      <ProductGrid products={products} />
      {total > products.length ? (
        <div className="mt-6 flex justify-center">
          <Link href="/shop" className="inline-flex min-h-11 items-center rounded-control border border-primary px-6 font-medium text-primary hover:bg-soft">{t("viewAll")}</Link>
        </div>
      ) : null}
    </section>
  );
}
