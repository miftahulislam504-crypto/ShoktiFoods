import { useTranslations } from "next-intl";
import type { ProductCard as Card } from "@/features/catalog/product-card";
import { QuickAdd } from "@/components/cart/QuickAdd";
import { WishlistButton } from "@/components/wishlist/WishlistButton";
import { FadeImage } from "@/components/ui/FadeImage";
import { IntentLink } from "@/components/ui/IntentLink";
import { discountPercent, Price } from "./Price";

interface Props {
  product: Card;
  /** True for the first cards on a page, so the browser fetches those images early. */
  priority?: boolean;
}

/**
 * Product card: white surface with a thin green-grey border, a square photo that is never cropped (packaging stays
 * whole), a terracotta "% off" pill only when there is a real previous price, the price with the old one struck
 * through, and a soft green "Add to cart" button. The whole card lifts on hover; the photo zooms gently.
 * The card is one link to the product page. The wishlist heart and "Add to cart" sit over it but outside the link
 * (a button cannot be nested in a link).
 */
export function ProductCard({ product, priority = false }: Props) {
  const t = useTranslations("card");
  const percent = discountPercent(product.priceMinor, product.compareAtMinor);
  // Every in-stock product gets "Add to cart" on the card. For a product with several sizes it adds the cheapest in-stock size.
  const quickAdd = product.inStock;

  return (
    <article className="sf-surface sf-lift relative h-full">
      <IntentLink
        href={`/products/${product.slug}`}
        className="group flex h-full flex-col rounded-card p-2.5 sm:p-3"
      >
        <div className="sf-zoom relative aspect-square overflow-hidden rounded-xl bg-surface-muted">
          {product.image ? (
            <FadeImage src={product.image.src} alt={product.image.alt} fill priority={priority}
              sizes="(min-width: 1024px) 22vw, (min-width: 768px) 30vw, 46vw"
              className="object-contain" />
          ) : null}
          {percent ? (
            <span className="absolute left-2 top-2 z-[1] rounded-full bg-accent px-2.5 py-1 text-[11px] font-semibold leading-none text-white sm:text-xs">
              {t("discount", { percent })}
            </span>
          ) : null}
          {!product.inStock ? (
            <span className="absolute bottom-2 left-2 z-[1] rounded-full bg-white/85 px-2.5 py-1 text-xs font-medium leading-none text-heading backdrop-blur-md">
              {t("outOfStock")}
            </span>
          ) : null}
        </div>
        <h3 className="mt-3 line-clamp-2 min-h-[2.75rem] text-[14px] font-medium leading-[22px] text-heading sm:min-h-12 sm:text-[15px] sm:leading-6">{product.name}</h3>
        <div className="mb-3 mt-1.5 min-h-8">
          <Price minor={product.priceMinor} compareAtMinor={product.compareAtMinor} />
        </div>
        {quickAdd ? (
          <span aria-hidden="true" className="mt-auto block min-h-11" />
        ) : (
          <span className="mt-auto inline-flex min-h-11 items-center justify-center rounded-control border border-line bg-surface-muted px-3 text-sm font-medium text-muted">
            {t("outOfStock")}
          </span>
        )}
      </IntentLink>
      <WishlistButton productId={product.id} name={product.name} />
      {quickAdd ? <QuickAdd productId={product.id} /> : null}
    </article>
  );
}
