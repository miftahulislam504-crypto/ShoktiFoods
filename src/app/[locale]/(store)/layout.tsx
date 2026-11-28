import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { AnnouncementBar } from "@/components/layout/AnnouncementBar";
import { BottomNav } from "@/components/layout/BottomNav";
import { CartDrawerProvider } from "@/components/cart/CartDrawerProvider";
import { WishlistProvider } from "@/components/wishlist/WishlistProvider";
import { FloatingContact } from "@/components/layout/FloatingContact";
import { Footer } from "@/components/layout/Footer";
import { HomeOnly } from "@/components/layout/HomeOnly";
import { RouteProgress } from "@/components/layout/RouteProgress";
import { TopBar } from "@/components/layout/TopBar";
import { CART_COOKIE, cartCount, parseCart } from "@/features/cart/cookie";
import { listPublishedCategories } from "@/features/catalog/categories";
import { listPublishedPages } from "@/features/content/pages";
import { getAnnouncement, getContactInfo } from "@/features/content/settings";
import { isLocale } from "@/i18n/locales";
import { parseWishlist, WISHLIST_COOKIE } from "@/features/wishlist/cookie";
import { getCurrentUser } from "@/lib/auth/session";
import { whatsappUrl } from "@/lib/contact";

type Props = { children: ReactNode; params: Promise<{ locale: string }> };

/** Storefront chrome: announcement strip (large screens only), sticky header, page content, the footer (home page only), the floating WhatsApp button and the phone bottom bar. Account pages and the admin panel have their own layouts. */
export default async function StoreLayout({ children, params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  setRequestLocale(locale);

  const t = await getTranslations("common");
  const [user, announcement, categories, pages, contact] = await Promise.all([
    getCurrentUser(),
    getAnnouncement(locale),
    listPublishedCategories(locale),
    listPublishedPages(locale),
    getContactInfo(locale),
  ]);

  const jar = await cookies();
  const count = cartCount(parseCart(jar.get(CART_COOKIE)?.value));
  const wishlistIds = parseWishlist(jar.get(WISHLIST_COOKIE)?.value);
  const hasAbout = pages.some((p) => p.slug === "about");
  const whatsapp = contact.whatsapp ? whatsappUrl(contact.whatsapp) : null;

  return (
    <WishlistProvider initialIds={wishlistIds}>
      <CartDrawerProvider>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-control focus:bg-white focus:px-4 focus:py-2 focus:text-primary">
        {t("skipToContent")}
      </a>
      <RouteProgress />
      {announcement ? <AnnouncementBar text={announcement} /> : null}
      <TopBar categories={categories.map(({ slug, name }) => ({ slug, name }))} signedIn={Boolean(user)} hasAbout={hasAbout} cartCount={count} />
      <main id="main" className="min-h-[60vh]">{children}</main>
      <HomeOnly><Footer hasAbout={hasAbout} contact={contact} /></HomeOnly>
      {whatsapp ? <FloatingContact href={whatsapp} /> : null}
      <BottomNav cartCount={count} />
      </CartDrawerProvider>
    </WishlistProvider>
  );
}
