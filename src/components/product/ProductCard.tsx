import { useLocale, useTranslations } from "next-intl";
import type { ProductCard as Card } from "@/features/catalog/product-card";
import { QuickAdd } from "@/components/cart/QuickAdd";
import { WishlistButton } from "@/components/wishlist/WishlistButton";
import { FadeImage } from "@/components/ui/FadeImage";
import { IntentLink } from "@/components/ui/IntentLink";
import type { Locale } from "@/i18n/locales";
import { formatTaka } from "@/lib/format";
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
  const locale = useLocale() as Locale;
  const percent = discountPercent(product.priceMinor, product.compareAtMinor);
  // One size and in stock: the card adds it straight to the cart. Several sizes need a choice, so those keep "View details".
  const quickAdd = product.inStock && product.variantCount === 1;
  const detail = product.variantCount > 1 ? t("options", { count: product.variantCount }) : product.variantLabel;

  return (
    <article className="relative h-full">
      <IntentLink
        href={`/products/${product.slug}`}
        className="group flex h-full flex-col rounded-2xl border border-line/50 bg-white p-2.5 shadow-[0_2px_16px_rgba(28,35,31,0.06)] transition duration-300 ease-out hover:-translate-y-0.5 hover:shadow-[0_10px_28px_rgba(28,35,31,0.12)] active:scale-[0.985] sm:p-3"
      >
        <div className="relative aspect-square overflow-hidden rounded-xl bg-soft">
          {product.image ? (
            <FadeImage src={product.image.src} alt={product.image.alt} fill priority={priority}
              sizes="(min-width: 1024px) 22vw, (min-width: 768px) 30vw, 46vw"
              className="object-cover group-hover:scale-[1.04]" />
          ) : null}
          {percent ? (
            <span className="absolute left-2 top-2 rounded-full bg-accent px-2.5 py-1 text-xs font-semibold leading-none text-white">
              {t("discount", { percent })}
            </span>
          ) : null}
          {!product.inStock ? (
            <span className="absolute bottom-2 left-2 rounded-full bg-white/75 px-2.5 py-1 text-xs font-medium leading-none text-heading backdrop-blur-md">
              {t("outOfStock")}
            </span>
          ) : null}
        </div>
        <h3 className="mt-3 line-clamp-2 min-h-12 text-[15px] font-semibold leading-6 text-heading sm:text-base">{product.name}</h3>
        {detail ? <p className="mt-0.5 text-[13px] text-muted">{detail}</p> : null}
        <div className="mb-3 mt-1.5 min-h-[3.25rem]">
          <Price minor={product.priceMinor} compareAtMinor={product.compareAtMinor} from={product.variantCount > 1} />
          {percent && product.compareAtMinor ? (
            <span className="mt-1.5 inline-block rounded-full bg-soft px-2.5 py-0.5 text-xs font-medium text-primary">
              {t("save", { amount: formatTaka(product.compareAtMinor - product.priceMinor, locale) })}
            </span>
          ) : null}
        </div>
        {quickAdd ? (
          <span aria-hidden="true" className="mt-auto block min-h-11" />
        ) : (
          <span className="mt-auto inline-flex min-h-11 items-center justify-center rounded-xl border border-primary/80 bg-white px-3 text-[15px] font-medium text-primary transition-colors duration-300 group-hover:bg-primary group-hover:text-white">
            {t("viewDetails")}
          </span>
        )}
      </IntentLink>
      <WishlistButton productId={product.id} name={product.name} />
      {quickAdd ? <QuickAdd productId={product.id} /> : null}
    </article>
  );
}
