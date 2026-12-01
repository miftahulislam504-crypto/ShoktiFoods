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
 * Product card (Ghorer Bazar style): crisp white card, glossy photo with a green "% off" badge, bold price with the
 * old price struck through, and an outlined "Add to cart" button. The whole card is one link to the product page.
 * The wishlist heart sits over the image corner but outside the link (a button cannot be nested in a link).
 */
export function ProductCard({ product, priority = false }: Props) {
  const t = useTranslations("card");
  const percent = discountPercent(product.priceMinor, product.compareAtMinor);
  // Every in-stock product gets "Add to cart" on the card. For a product with several sizes it adds the cheapest in-stock size.
  const quickAdd = product.inStock;

  return (
    <article className="relative h-full">
      <IntentLink
        href={`/products/${product.slug}`}
        className="group flex h-full flex-col rounded-[10px] border border-line/60 bg-white p-2.5 shadow-[0_1px_3px_rgba(28,35,31,0.06),0_6px_18px_rgba(31,90,61,0.08)] transition duration-300 ease-out hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-[0_10px_26px_rgba(31,90,61,0.18)] active:scale-[0.985] sm:p-3"
      >
        <div className="shine relative aspect-[100/110] overflow-hidden rounded-lg bg-gradient-to-b from-white to-soft/70">
          {product.image ? (
            <FadeImage src={product.image.src} alt={product.image.alt} fill priority={priority}
              sizes="(min-width: 1024px) 22vw, (min-width: 768px) 30vw, 46vw"
              className="object-cover group-hover:scale-[1.04]" />
          ) : null}
          {percent ? (
            <span className="absolute left-0 top-2 z-[1] rounded-r-md bg-gradient-to-br from-[#3ccf86] to-[#1b8a52] py-1 pl-2 pr-2.5 text-[11px] font-semibold leading-none text-white shadow-[0_2px_6px_rgba(27,138,82,0.4)] sm:text-xs">
              {t("discount", { percent })}
            </span>
          ) : null}
          {!product.inStock ? (
            <span className="absolute bottom-2 left-2 z-[1] rounded-full bg-white/80 px-2.5 py-1 text-xs font-medium leading-none text-heading backdrop-blur-md">
              {t("outOfStock")}
            </span>
          ) : null}
        </div>
        <h3 className="mt-3.5 line-clamp-2 min-h-[2.75rem] text-[14px] font-normal leading-[22px] text-heading sm:min-h-12 sm:text-[15px] sm:leading-6">{product.name}</h3>
        <div className="mb-3.5 mt-2 min-h-8">
          <Price minor={product.priceMinor} compareAtMinor={product.compareAtMinor} />
        </div>
        {quickAdd ? (
          <span aria-hidden="true" className="mt-auto block min-h-11" />
        ) : (
          <span className="mt-auto inline-flex min-h-11 items-center justify-center rounded-lg border border-line bg-soft px-3 text-sm font-medium text-muted">
            {t("outOfStock")}
          </span>
        )}
      </IntentLink>
      <WishlistButton productId={product.id} name={product.name} />
      {quickAdd ? <QuickAdd productId={product.id} /> : null}
    </article>
  );
}
