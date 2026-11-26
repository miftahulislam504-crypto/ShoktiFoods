import Image from "next/image";
import { useTranslations } from "next-intl";
import type { ProductCard as Card } from "@/features/catalog/product-card";
import { WishlistButton } from "@/components/wishlist/WishlistButton";
import { Link } from "@/i18n/navigation";
import { discountPercent, Price } from "./Price";

interface Props {
  product: Card;
  /** True for the first cards on a page, so the browser fetches those images early. */
  priority?: boolean;
}

/**
 * Product card. The whole card is one link to the product page. The wishlist
 * heart sits over the image corner but outside the link (a button cannot be
 * nested in a link).
 */
export function ProductCard({ product, priority = false }: Props) {
  const t = useTranslations("card");
  const percent = discountPercent(product.priceMinor, product.compareAtMinor);
  const detail = product.variantCount > 1 ? t("options", { count: product.variantCount }) : product.variantLabel;

  return (
    <article className="relative h-full">
      <Link
        href={`/products/${product.slug}`}
        className="group flex h-full flex-col rounded-card border border-line bg-white p-2.5 transition-colors hover:border-primary sm:p-3"
      >
        <div className="relative aspect-square overflow-hidden rounded-card bg-soft">
          {product.image ? (
            <Image src={product.image.src} alt={product.image.alt} fill priority={priority}
              sizes="(min-width: 1024px) 22vw, (min-width: 768px) 30vw, 46vw"
              className="object-cover transition-transform duration-300 group-hover:scale-[1.03]" />
          ) : null}
          {percent ? (
            <span className="absolute left-2 top-2 rounded-control bg-accent px-2 py-0.5 text-xs font-semibold text-white">
              {t("discount", { percent })}
            </span>
          ) : null}
          {!product.inStock ? (
            <span className="absolute bottom-2 left-2 rounded-control bg-white px-2 py-0.5 text-xs font-medium text-heading">
              {t("outOfStock")}
            </span>
          ) : null}
        </div>
        <h3 className="mt-2.5 text-[15px] font-semibold leading-6 text-heading sm:text-[17px] sm:leading-[26px]">{product.name}</h3>
        {detail ? <p className="mt-0.5 text-[13px] text-muted">{detail}</p> : null}
        <div className="mb-3 mt-1.5">
          <Price minor={product.priceMinor} compareAtMinor={product.compareAtMinor} from={product.variantCount > 1} />
        </div>
        <span className="mt-auto inline-flex min-h-11 items-center justify-center rounded-control border border-primary bg-primary px-3 text-[15px] font-medium text-white transition-colors group-hover:border-primary-dark group-hover:bg-primary-dark">
          {t("viewDetails")}
        </span>
      </Link>
      <WishlistButton productId={product.id} name={product.name} />
    </article>
  );
}
