import Image from "next/image";
import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/locales";
import { formatNumber } from "@/lib/format";
import type { MediaImage } from "@/lib/media";
import { WishlistLink } from "@/components/wishlist/WishlistLink";
import { CartIcon, SearchIcon, TruckIcon } from "./Icons";
import { HeaderSearch } from "./HeaderSearch";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { MobileMenu } from "./MobileMenu";
import { NavLinks, type NavItem } from "./NavLinks";
import { SignOutButton } from "./SignOutButton";

interface TopBarProps {
  logo: MediaImage | null;
  signedIn: boolean;
  /** Show "About us" only when that page is published. */
  hasAbout: boolean;
  /** Items in the cart (from the cart cookie), shown as a badge on the cart icon. */
  cartCount: number;
}

const iconButton = "inline-flex h-11 w-11 items-center justify-center text-heading transition-colors hover:text-primary";
const textLink = "inline-flex min-h-11 items-center px-2 text-sm font-medium";

/**
 * Sticky header. Phones: menu and track order, centred logo, language and cart, with a full-width search field under it that scrolls away.
 * From 1024 px: logo, main menu, language, search, track order, wishlist, cart and account in one row.
 */
export async function TopBar({ logo, signedIn, hasAbout, cartCount }: TopBarProps) {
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
      <header className="sticky top-0 z-30 border-b border-line bg-white">
        <div className="mx-auto grid h-16 max-w-[1200px] grid-cols-[1fr_auto_1fr] items-center px-2 lg:flex lg:h-20 lg:justify-between lg:gap-2 lg:px-8">
          <div className="flex items-center lg:hidden">
            <MobileMenu items={items}>{account}</MobileMenu>
            <Link href="/track-order" aria-label={t("nav.trackOrder")} className={iconButton}><TruckIcon /></Link>
          </div>
          <Link href="/" aria-label={t("common.home")} className="px-1 lg:order-first">
            {logo?.width && logo.height ? (
              <Image src={logo.src} alt={logo.alt} width={logo.width} height={logo.height} priority
                sizes="140px" className="h-12 w-auto lg:h-14" />
            ) : null}
          </Link>
          <nav aria-label={t("common.primaryNav")} className="hidden lg:block">
            <NavLinks items={items} />
          </nav>
          <div className="flex items-center justify-end">
            <LanguageSwitcher />
            <Link href="/search" aria-label={t("common.search")} className={`${iconButton} hidden lg:inline-flex`}><SearchIcon /></Link>
            <Link href="/track-order" aria-label={t("nav.trackOrder")} title={t("nav.trackOrder")} className={`${iconButton} hidden lg:inline-flex`}><TruckIcon /></Link>
            <WishlistLink className="hidden lg:inline-flex" />
            <Link href="/cart" aria-label={cartCount > 0 ? t("common.cartWithCount", { count: cartCount }) : t("common.cart")} className={`${iconButton} relative`}>
              <CartIcon />
              {cartCount > 0 ? (
                <span aria-hidden="true" className="absolute right-0 top-1 min-w-[18px] rounded-full bg-primary px-1 text-center text-[11px] font-semibold leading-[18px] text-white">
                  {formatNumber(cartCount, locale)}
                </span>
              ) : null}
            </Link>
            <div className="hidden lg:block">{account}</div>
          </div>
        </div>
      </header>
      <HeaderSearch />
    </>
  );
}
