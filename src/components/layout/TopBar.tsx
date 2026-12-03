import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/locales";
import { formatNumber } from "@/lib/format";
import { CartButton } from "@/components/cart/CartButton";
import { WishlistLink } from "@/components/wishlist/WishlistLink";
import { BrandLogo } from "./BrandLogo";
import { CartIcon, SearchIcon, TruckIcon } from "./Icons";
import { HeaderSearch } from "./HeaderSearch";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { MobileMenu, type MenuCategory } from "./MobileMenu";
import { NavLinks, type NavItem } from "./NavLinks";
import { SignOutButton } from "./SignOutButton";

interface TopBarProps {
  /** Published categories, listed under "Categories" in the phone menu. */
  categories: MenuCategory[];
  signedIn: boolean;
  /** Show "About us" only when that page is published. */
  hasAbout: boolean;
  /** Items in the cart (from the cart cookie), shown as a badge on the cart icon. */
  cartCount: number;
}

const iconButton = "h-11 w-11 items-center justify-center rounded-full text-heading transition-colors hover:bg-soft hover:text-primary";
const textLink = "inline-flex min-h-11 items-center rounded-full px-3 text-sm font-medium transition-colors hover:bg-soft";

/**
 * Sticky header. Phones: menu and logo side by side on the left, track order and cart on the right, with a full-width search field under it that scrolls away
 * (search and wishlist are not repeated in the bar; language and the rest of the settings are on the Account screen).
 * From 1024 px: logo, main menu, language, search, track order, wishlist, cart and account in one row (the search field
 * is a full input from 1280 px; below that it is an icon link to the search page).
 */
export async function TopBar({ categories, signedIn, hasAbout, cartCount }: TopBarProps) {
  const t = await getTranslations();
  const locale = (await getLocale()) as Locale;
  const items: NavItem[] = [
    { href: "/", label: t("nav.home") },
    { href: "/shop", label: t("nav.shop") },
    { href: "/categories", label: t("nav.categories") },
    ...(hasAbout ? [{ href: "/pages/about", label: t("nav.about") }] : []),
    { href: "/contact", label: t("nav.contact") },
  ];
  const account = signedIn ? (
    <div className="flex flex-col lg:flex-row lg:items-center">
      <Link href="/account/orders" className={`${textLink} text-heading`}>{t("common.orders")}</Link>
      <SignOutButton />
    </div>
  ) : (
    <Link href="/auth/sign-in" className={`${textLink} text-primary`}>
      {t("common.signIn")}
    </Link>
  );

  return (
    <>
      <header className="glass-header sticky top-0 z-30 border-b border-line/80">
        <div className="sf-container flex h-16 items-center justify-between gap-2 px-2 sm:px-4 lg:h-[76px] lg:gap-3 lg:px-8">
          <div className="flex items-center">
            <MobileMenu items={items} categories={categories} />
            <Link href="/" aria-label={t("common.home")} className="px-1">
              <BrandLogo priority className="h-11 w-auto saturate-[.75] brightness-[1.08] lg:h-[52px]" />
            </Link>
          </div>
          <nav aria-label={t("common.primaryNav")} className="hidden lg:block">
            <NavLinks items={items} />
          </nav>
          <div className="flex items-center justify-end">
            <div className="hidden lg:block"><LanguageSwitcher /></div>
            <HeaderSearch variant="desktop" />
            <Link href="/search" aria-label={t("common.search")} className={`${iconButton} hidden lg:flex xl:hidden`}><SearchIcon /></Link>
            <Link href="/track-order" aria-label={t("nav.trackOrder")} title={t("nav.trackOrder")} className={`${iconButton} inline-flex`}><TruckIcon /></Link>
            <WishlistLink className="hidden lg:inline-flex" />
            <CartButton label={cartCount > 0 ? t("common.cartWithCount", { count: cartCount }) : t("common.cart")} className={`${iconButton} relative inline-flex`}>
              <CartIcon />
              {cartCount > 0 ? (
                <span key={cartCount} aria-hidden="true" className="badge-pop absolute right-0 top-1 min-w-[18px] rounded-full bg-accent px-1 text-center text-[11px] font-semibold leading-[18px] text-white">
                  {formatNumber(cartCount, locale)}
                </span>
              ) : null}
            </CartButton>
            <div className="hidden lg:block">{account}</div>
          </div>
        </div>
      </header>
      <HeaderSearch variant="mobile" />
    </>
  );
}
