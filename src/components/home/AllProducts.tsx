import { getTranslations } from "next-intl/server";
import { ProductGrid } from "@/components/product/ProductGrid";
import type { ProductCard } from "@/features/catalog/product-card";
import { Link } from "@/i18n/navigation";
import { SectionHeader } from "@/components/ui/SectionHeader";

/** Every published product, featured ones first (see listProducts). Not drawn when the shop has no products yet. */
export async function AllProducts({ products, total }: { products: ProductCard[]; total: number }) {
  if (products.length === 0) return null;
  const t = await getTranslations("home");
  return (
    <section aria-labelledby="products-title" className="sf-container pt-10 lg:pt-16">
      <SectionHeader id="products-title" title={t("allProductsTitle")} href="/shop" linkLabel={t("viewAll")} />
      <ProductGrid products={products} />
      {total > products.length ? (
        <div className="mt-8 flex justify-center">
          <Link href="/shop" className="inline-flex min-h-12 items-center rounded-control border border-primary bg-white px-7 font-medium text-primary transition-colors hover:bg-primary hover:text-white">{t("viewAll")}</Link>
        </div>
      ) : null}
    </section>
  );
}
