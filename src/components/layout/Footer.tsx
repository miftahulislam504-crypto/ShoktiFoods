import Image from "next/image";
import { getLocale, getTranslations } from "next-intl/server";
import type { CategoryCard } from "@/features/catalog/categories";
import type { ContactInfo } from "@/features/content/settings";
import type { PageLink } from "@/features/content/pages";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/locales";
import { toLocaleDigits } from "@/lib/format";
import type { MediaImage } from "@/lib/media";
import { FooterContact, FooterSocial } from "./FooterContact";

interface FooterProps {
  logo: MediaImage | null;
  categories: CategoryCard[];
  /** Published policy pages (About is linked separately, when it exists). */
  pages: PageLink[];
  hasAbout: boolean;
  contact: ContactInfo;
}

const heading = "mb-3 text-base font-semibold text-heading after:mt-2 after:block after:h-0.5 after:w-6 after:bg-primary";
const link = "inline-flex min-h-9 items-center text-body underline-offset-4 transition-colors hover:text-primary hover:underline";

/**
 * Footer: brand and quick contact, then four link groups, then a deep green strip with the copyright.
 * Only facts that exist in the database are drawn (no link for a missing page, number or address).
 */
export async function Footer({ logo, categories, pages, hasAbout, contact }: FooterProps) {
  const locale = (await getLocale()) as Locale;
  const t = await getTranslations("footer");
  const nav = await getTranslations("nav");
  const common = await getTranslations("common");
  const year = toLocaleDigits(String(new Date().getFullYear()), locale);

  return (
    <footer className="mt-16 border-t border-line bg-white">
      <div className="mx-auto grid max-w-[1200px] grid-cols-2 gap-x-6 gap-y-9 px-5 pb-10 pt-10 text-[15px] sm:gap-x-8 lg:grid-cols-[1.5fr_1fr_1fr_1.1fr_1.4fr] lg:px-8 lg:pt-14">
        <section className="col-span-2 lg:col-span-1">
          {logo?.width && logo.height ? (
            <Image src={logo.src} alt={logo.alt} width={logo.width} height={logo.height} sizes="160px" className="h-14 w-auto" />
          ) : null}
          <p className="mt-4 max-w-sm leading-7">{t("tagline")}</p>
          <FooterSocial contact={contact} />
        </section>

        <nav aria-labelledby="footer-quick">
          <h2 id="footer-quick" className={heading}>{t("quickLinks")}</h2>
          <ul>
            <li><Link href="/" className={link}>{nav("home")}</Link></li>
            <li><Link href="/shop" className={link}>{nav("shop")}</Link></li>
            <li><Link href="/categories" className={link}>{nav("categories")}</Link></li>
            {hasAbout ? <li><Link href="/pages/about" className={link}>{t("about")}</Link></li> : null}
            <li><Link href="/contact" className={link}>{t("contact")}</Link></li>
          </ul>
        </nav>

        {categories.length > 0 ? (
          <nav aria-labelledby="footer-categories">
            <h2 id="footer-categories" className={heading}>{t("categories")}</h2>
            <ul>{categories.map((c) => (
              <li key={c.slug}><Link href={`/categories/${c.slug}`} className={link}>{c.name}</Link></li>
            ))}</ul>
          </nav>
        ) : null}

        <nav aria-labelledby="footer-care" className="col-span-2 lg:col-span-1">
          <h2 id="footer-care" className={heading}>{t("support")}</h2>
          <ul className="columns-2 gap-6 lg:columns-1">
            {pages.map((p) => (
              <li key={p.slug} className="break-inside-avoid"><Link href={`/pages/${p.slug}`} className={link}>{p.title}</Link></li>
            ))}
            <li className="break-inside-avoid"><Link href="/track-order" className={link}>{nav("trackOrder")}</Link></li>
            <li className="break-inside-avoid"><Link href="/account/orders" className={link}>{common("orders")}</Link></li>
          </ul>
        </nav>

        <FooterContact contact={contact} locale={locale} headingClass={heading} linkClass={link} />
      </div>

      <div data-footer-end className="bg-primary px-5 py-4 text-sm text-white/90">
        <p className="mx-auto max-w-[1200px] lg:px-8">{t("copyright", { year })}</p>
      </div>
    </footer>
  );
}
