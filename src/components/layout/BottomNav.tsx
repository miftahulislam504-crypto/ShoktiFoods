"use client";

import type { ComponentType, SVGProps } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import type { Locale } from "@/i18n/locales";
import { formatNumber } from "@/lib/format";
import { useWishlist } from "@/components/wishlist/WishlistProvider";
import { BagIcon, CartIcon, HeartIcon, HomeIcon, UserIcon } from "./Icons";

interface Item {
  href: string;
  label: string;
  Icon: ComponentType<SVGProps<SVGSVGElement>>;
  /** Path prefixes that count as being in this section. */
  sections: string[];
  badge?: number;
}

/**
 * Five-button bar fixed to the bottom of phone screens: Home, Shop, Wishlist, Cart, Account (the Account screen holds the settings).
 * Hidden from 1024 px up, during checkout, and on the product page (its purchase bar takes the place).
 */
export function BottomNav({ cartCount }: { cartCount: number }) {
  const t = useTranslations();
  const locale = useLocale() as Locale;
  const pathname = usePathname();
  const wishlistCount = useWishlist()?.count ?? 0;
  if (pathname.startsWith("/checkout")) return null;

  const items: Item[] = [
    { href: "/", label: t("nav.home"), Icon: HomeIcon, sections: [] },
    { href: "/shop", label: t("nav.shop"), Icon: BagIcon, sections: ["/shop", "/categories", "/products", "/search"] },
    { href: "/wishlist", label: t("nav.wishlist"), Icon: HeartIcon, sections: ["/wishlist"], badge: wishlistCount },
    { href: "/cart", label: t("common.cart"), Icon: CartIcon, sections: ["/cart"], badge: cartCount },
    { href: "/account", label: t("nav.account"), Icon: UserIcon, sections: ["/account", "/auth"] },
  ];

  return (
    <nav aria-label={t("common.bottomNav")} data-bottom-nav
      className="fixed inset-x-0 bottom-0 z-30 bg-primary pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_16px_rgba(0,0,0,0.12)] lg:hidden">
      <ul className="mx-auto grid max-w-lg grid-cols-5">
        {items.map(({ href, label, Icon, sections, badge }) => {
          const active = href === "/" ? pathname === "/" : sections.some((s) => pathname === s || pathname.startsWith(`${s}/`));
          return (
            <li key={href}>
              <Link href={href} aria-current={active ? "page" : undefined}
                className={`flex min-h-14 flex-col items-center justify-center gap-0.5 text-[11px] transition-colors ${
                  active ? "bg-primary-dark font-semibold text-white" : "text-white/75 hover:text-white"
                }`}>
                <span className="relative">
                  <Icon className="h-6 w-6" />
                  {badge ? (
                    <span aria-hidden="true" className="absolute -right-2.5 -top-1.5 min-w-[18px] rounded-full bg-accent px-1 text-center text-[11px] font-semibold leading-[18px] text-white">
                      {formatNumber(badge, locale)}
                    </span>
                  ) : null}
                </span>
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
