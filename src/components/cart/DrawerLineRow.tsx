"use client";

import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { CloseIcon, MinusIcon, PlusIcon } from "@/components/layout/Icons";
import type { DrawerLine } from "@/features/cart/actions";
import { MAX_QUANTITY } from "@/features/cart/cookie";
import type { DrawerIntent } from "@/features/cart/drawer";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/locales";
import { formatNumber, formatTaka } from "@/lib/format";

const step = "inline-flex h-9 w-9 items-center justify-center rounded-full border border-primary text-primary transition duration-150 active:scale-90 hover:bg-soft disabled:opacity-40";

interface Props {
  line: DrawerLine;
  onChange: (line: DrawerLine, intent: DrawerIntent) => void;
  onNavigate: () => void;
}

/** One line in the slide-in cart: photo, name, size, quantity buttons, line total and remove. */
export function DrawerLineRow({ line, onChange, onNavigate }: Props) {
  const t = useTranslations("cart");
  const locale = useLocale() as Locale;
  const href = `/products/${line.productSlug}`;
  return (
    <li className="flex gap-3 py-4">
      <Link href={href} onClick={onNavigate} className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-surface-muted ring-1 ring-line">
        {line.image ? <Image src={line.image.src} alt={line.image.alt} fill sizes="80px" className="object-contain" /> : null}
      </Link>
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <Link href={href} onClick={onNavigate} className="line-clamp-2 text-[15px] font-semibold leading-5 text-heading hover:text-primary">{line.name}</Link>
            <p className="text-[13px] text-muted">{line.label}</p>
          </div>
          <button type="button" onClick={() => onChange(line, "remove")} aria-label={t("remove", { name: line.name })}
            className="-mr-2 -mt-1 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-muted transition active:scale-90 hover:text-error">
            <CloseIcon className="h-5 w-5" />
          </button>
        </div>
        {!line.inStock ? <p className="mt-1 text-[13px] text-error">{t("unavailableLine")}</p> : null}
        <div className="mt-2 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => onChange(line, "decrease")} aria-label={t("decrease", { name: line.name })} className={step}><MinusIcon className="h-4 w-4" /></button>
            <span className="min-w-6 text-center font-medium text-heading" aria-live="polite">{formatNumber(line.quantity, locale)}</span>
            <button type="button" onClick={() => onChange(line, "increase")} disabled={line.quantity >= MAX_QUANTITY} aria-label={t("increase", { name: line.name })} className={step}><PlusIcon className="h-4 w-4" /></button>
          </div>
          <span className="font-semibold text-heading">{formatTaka(line.unitPriceMinor * line.quantity, locale)}</span>
        </div>
      </div>
    </li>
  );
}
