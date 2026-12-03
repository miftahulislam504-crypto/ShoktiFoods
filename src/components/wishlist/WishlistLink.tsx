"use client";

import { useLocale, useTranslations } from "next-intl";
import { HeartIcon } from "@/components/layout/Icons";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/locales";
import { formatNumber } from "@/lib/format";
import { useWishlist } from "./WishlistProvider";

/** Heart with the number of saved products, for the desktop header (phones use the bottom bar). */
export function WishlistLink({ className = "" }: { className?: string }) {
  const t = useTranslations("wishlist");
  const locale = useLocale() as Locale;
  const count = useWishlist()?.count ?? 0;
  return (
    <Link href="/wishlist" aria-label={count > 0 ? t("linkWithCount", { count }) : t("link")} title={t("link")}
      className={`relative h-11 w-11 items-center justify-center rounded-full text-heading transition-colors hover:bg-soft hover:text-primary ${className}`}>
      <HeartIcon />
      {count > 0 ? (
        <span aria-hidden="true" className="absolute right-0 top-1 min-w-[18px] rounded-full bg-accent px-1 text-center text-[11px] font-semibold leading-[18px] text-white">
          {formatNumber(count, locale)}
        </span>
      ) : null}
    </Link>
  );
}
