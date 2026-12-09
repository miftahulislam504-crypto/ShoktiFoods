import { getLocale, getTranslations } from "next-intl/server";
import type { ContactInfo } from "@/features/content/settings";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/locales";
import { toLocaleDigits } from "@/lib/format";
import { BrandLogo } from "./BrandLogo";
import { FooterContact, FooterSocial } from "./FooterContact";

interface FooterProps {
  /** Show "About us" only when that page is published. */
  hasAbout: boolean;
  contact: ContactInfo;
}

const heading = "mb-3 text-base font-semibold text-white after:mt-2 after:block after:h-0.5 after:w-8 after:rounded-full after:bg-gold";
const link = "inline-flex min-h-9 items-center text-white/80 underline-offset-4 transition-colors hover:text-white hover:underline";

/**
 * Footer, drawn on the home page only (see HomeOnly): deep forest green with the logo on a white tile, then brand and
 * quick contact, "Quick links" and "Get in touch" side by side, and a darker strip with the copyright. Categories and
 * customer care live in the menu and on the Account screen. Only facts that exist in the database are drawn.
 */
export async function Footer({ hasAbout, contact }: FooterProps) {
  const locale = (await getLocale()) as Locale;
  const t = await getTranslations("footer");
  const nav = await getTranslations("nav");
  const year = toLocaleDigits(String(new Date().getFullYear()), locale);

  return (
    <footer data-on-dark className="sf-footer mt-16 bg-primary-dark text-white/80">
      <div className="sf-container grid grid-cols-2 gap-x-6 gap-y-9 pb-10 pt-12 text-[14px] sm:gap-x-8 sm:text-[15px] lg:grid-cols-[1.5fr_1fr_1.4fr] lg:pt-16">
        <section className="col-span-2 lg:col-span-1">
          <span className="inline-flex rounded-2xl bg-white px-4 py-2.5 shadow-card">
            <BrandLogo className="h-12 w-auto" />
          </span>
          <p className="mt-5 max-w-sm leading-7 text-white/85">{t("tagline")}</p>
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

        <FooterContact contact={contact} locale={locale} headingClass={heading} linkClass={link} />
      </div>

      <div data-footer-end className="border-t border-white/10 bg-black/20 py-4 text-sm text-white/80">
        <p className="sf-container">{t("copyright", { year })}</p>
      </div>
    </footer>
  );
}
