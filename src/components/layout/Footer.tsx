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

const heading = "mb-3 text-base font-semibold text-heading after:mt-2 after:block after:h-0.5 after:w-6 after:bg-primary";
const link = "inline-flex min-h-9 items-center text-body underline-offset-4 transition-colors hover:text-primary hover:underline";

/**
 * Footer, drawn on the home page only (see HomeOnly): brand and quick contact, then "Quick links" and "Get in touch"
 * side by side, then a deep green strip with the copyright. Categories and customer care live in the menu and on the
 * Account screen. Only facts that exist in the database are drawn (no number or address that is missing).
 */
export async function Footer({ hasAbout, contact }: FooterProps) {
  const locale = (await getLocale()) as Locale;
  const t = await getTranslations("footer");
  const nav = await getTranslations("nav");
  const year = toLocaleDigits(String(new Date().getFullYear()), locale);

  return (
    <footer className="mt-16 border-t border-line bg-page">
      <div className="mx-auto grid max-w-[1200px] grid-cols-2 gap-x-6 gap-y-9 px-5 pb-10 pt-10 text-[14px] sm:gap-x-8 sm:text-[15px] lg:grid-cols-[1.5fr_1fr_1.4fr] lg:px-8 lg:pt-14">
        <section className="col-span-2 lg:col-span-1">
          <BrandLogo className="h-14 w-auto mix-blend-multiply" />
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

        <FooterContact contact={contact} locale={locale} headingClass={heading} linkClass={link} />
      </div>

      <div data-footer-end className="bg-primary px-5 py-4 text-sm text-white/90">
        <p className="mx-auto max-w-[1200px] lg:px-8">{t("copyright", { year })}</p>
      </div>
    </footer>
  );
}
