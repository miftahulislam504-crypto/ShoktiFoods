import Image from "next/image";
import type { ReactNode } from "react";
import { useLocale, useTranslations } from "next-intl";
import { CloseIcon, MinusIcon, PlusIcon } from "@/components/layout/Icons";
import { updateCartLineAction } from "@/features/cart/actions";
import { MAX_QUANTITY } from "@/features/cart/cookie";
import type { CartLine } from "@/features/cart/load";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/locales";
import { formatNumber, formatTaka } from "@/lib/format";

const stepper = "inline-flex h-11 w-11 items-center justify-center text-primary transition-colors hover:bg-soft disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent";

function LineButton({ variantId, intent, label, disabled, className, children }: {
  variantId: string; intent: "increase" | "decrease" | "remove"; label: string; disabled?: boolean; className: string; children: ReactNode;
}) {
  return (
    <form action={updateCartLineAction}>
      <input type="hidden" name="variantId" value={variantId} />
      <input type="hidden" name="intent" value={intent} />
      <button type="submit" aria-label={label} disabled={disabled} className={className}>{children}</button>
    </form>
  );
}

/** One cart line: photo, name, size, price, quantity buttons and remove. Buttons are plain forms, so they work without client JavaScript. */
export function CartLineRow({ line }: { line: CartLine }) {
  const t = useTranslations("cart");
  const locale = useLocale() as Locale;
  return (
    <li className="flex gap-3.5 py-4 sm:gap-4">
      <Link href={`/products/${line.productSlug}`} className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-surface-muted ring-1 ring-line sm:h-24 sm:w-24">
        {line.image ? <Image src={line.image.src} alt={line.image.alt} fill sizes="96px" className="object-contain" /> : null}
      </Link>
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <Link href={`/products/${line.productSlug}`} className="block text-[15px] font-semibold leading-6 text-heading hover:text-primary">{line.name}</Link>
            <p className="text-[13px] text-muted">{line.label}</p>
          </div>
          <LineButton variantId={line.variantId} intent="remove" label={t("remove", { name: line.name })}
            className="-mr-2 -mt-2 inline-flex h-11 w-11 items-center justify-center text-muted hover:text-error">
            <CloseIcon width={20} height={20} />
          </LineButton>
        </div>
        {line.inStock ? null : <p role="alert" className="mt-1 text-sm font-medium text-error">{t("unavailableLine")}</p>}
        <div className="mt-2 flex items-center justify-between gap-2">
          <div className="flex items-center overflow-hidden rounded-control border border-field bg-white">
            <LineButton variantId={line.variantId} intent="decrease" label={t("decrease", { name: line.name })} disabled={line.quantity <= 1} className={stepper}><MinusIcon /></LineButton>
            <output className="min-w-9 text-center text-base font-semibold text-heading">{formatNumber(line.quantity, locale)}</output>
            <LineButton variantId={line.variantId} intent="increase" label={t("increase", { name: line.name })} disabled={line.quantity >= MAX_QUANTITY || !line.inStock} className={stepper}><PlusIcon /></LineButton>
          </div>
          <p className="text-base font-semibold text-heading">{formatTaka(line.lineTotalMinor, locale)}</p>
        </div>
      </div>
    </li>
  );
}
