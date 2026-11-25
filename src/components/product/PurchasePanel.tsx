"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { MinusIcon, PlusIcon } from "@/components/layout/Icons";
import { addToCartAction } from "@/features/cart/actions";
import { MAX_QUANTITY } from "@/features/cart/cookie";
import type { ProductVariant } from "@/features/catalog/product";
import { Link, useRouter } from "@/i18n/navigation";
import { Price } from "./Price";

interface Props {
  variants: ProductVariant[];
  /** Phone shown as an alternative way to order: digits in the page language, and the tel: link. */
  phoneText: string | null;
  phoneHref: string | null;
}

const step = "inline-flex h-11 w-11 items-center justify-center rounded-control border border-primary text-primary transition-colors hover:bg-soft disabled:opacity-50";

/**
 * Price, size choice, quantity and the two purchase buttons. "Add to cart" and
 * "Buy now" call a Server Action that checks the variant is in stock; prices come
 * from the database and are checked again when the order is placed.
 */
export function PurchasePanel({ variants, phoneText, phoneHref }: Props) {
  const t = useTranslations("product");
  const [selectedId, setSelectedId] = useState((variants.find((v) => v.inStock) ?? variants[0]).id);
  const [quantity, setQuantity] = useState(1);
  const selected = variants.find((v) => v.id === selectedId) ?? variants[0];
  const [pending, startTransition] = useTransition();
  const [status, setStatus] = useState<"added" | "error" | null>(null);
  const router = useRouter();
  const canBuy = selected.inStock && !pending;

  function add(thenCheckout: boolean) {
    setStatus(null);
    startTransition(async () => {
      const result = await addToCartAction(selected.id, quantity);
      if (!result.ok) return setStatus("error");
      if (thenCheckout) router.push("/checkout");
      else setStatus("added");
    });
  }

  return (
    <div>
      <Price minor={selected.priceMinor} compareAtMinor={selected.compareAtMinor} large />
      <p className={`mt-1 text-sm font-medium ${selected.inStock ? "text-primary" : "text-muted"}`}>
        {selected.inStock ? t("inStock") : t("outOfStock")}
      </p>

      {variants.length > 1 ? (
        <div role="group" aria-label={t("variantGroup")} className="mt-4 flex flex-wrap gap-2">
          {variants.map((variant) => (
            <button key={variant.id} type="button" aria-pressed={variant.id === selected.id}
              onClick={() => setSelectedId(variant.id)}
              className={`min-h-11 min-w-[84px] rounded-control px-4 text-base transition-colors ${
                variant.id === selected.id
                  ? "border-2 border-primary bg-soft font-medium text-heading"
                  : "border border-field bg-white text-heading hover:border-primary"
              }`}>
              {variant.label}
            </button>
          ))}
        </div>
      ) : (
        <p className="mt-3 text-[15px] text-muted">{selected.label}</p>
      )}

      <div className="my-4 flex items-center gap-2.5">
        <span className="text-[15px] font-semibold text-heading">{t("quantity")}</span>
        <button type="button" aria-label={t("decrease")} disabled={quantity <= 1}
          onClick={() => setQuantity((q) => Math.max(1, q - 1))} className={step}><MinusIcon /></button>
        <output aria-live="polite" className="min-w-8 text-center text-[17px] font-semibold text-heading">{quantity}</output>
        <button type="button" aria-label={t("increase")} disabled={quantity >= MAX_QUANTITY}
          onClick={() => setQuantity((q) => Math.min(MAX_QUANTITY, q + 1))} className={step}><PlusIcon /></button>
      </div>

      <div data-sticky-bar className="fixed inset-x-0 bottom-0 z-20 flex gap-2.5 border-t border-line bg-white px-5 pb-[max(0.625rem,env(safe-area-inset-bottom))] pt-2.5 lg:static lg:border-0 lg:p-0">
        <button type="button" disabled={!canBuy} onClick={() => add(false)}
          className="inline-flex min-h-11 flex-1 items-center justify-center rounded-control border border-primary bg-white px-4 font-medium text-primary disabled:cursor-not-allowed disabled:opacity-60">
          {t("addToCart")}
        </button>
        <button type="button" disabled={!canBuy} onClick={() => add(true)}
          className="inline-flex min-h-11 flex-1 items-center justify-center rounded-control border border-primary bg-primary px-4 font-medium text-white disabled:cursor-not-allowed disabled:opacity-60">
          {t("buyNow")}
        </button>
      </div>

      {status === "added" ? (
        <p role="status" className="rounded-control bg-soft px-3 py-2 text-sm text-heading">
          {t("added")}{" "}
          <Link href="/cart" className="font-medium text-primary underline">{t("viewCart")}</Link>
        </p>
      ) : null}
      {status === "error" ? <p role="alert" className="text-sm text-error">{t("addFailed")}</p> : null}

      {phoneText ? (
        <p className="mt-3 text-sm">
          {t("orderByPhone")}{" "}
          <a href={phoneHref ?? undefined} className="font-medium text-primary underline">{phoneText}</a>
        </p>
      ) : null}
    </div>
  );
}
