import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { TrackOrderForm } from "@/components/track/TrackOrderForm";
import { getContactInfo } from "@/features/content/settings";
import { isLocale } from "@/i18n/locales";
import { Link } from "@/i18n/navigation";
import { formatPhone, toE164, whatsappUrl } from "@/lib/contact";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = await getTranslations({ locale, namespace: "trackOrder" });
  return { title: t("title"), robots: { index: false, follow: false } };
}

export default async function TrackOrderPage({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) return null;
  setRequestLocale(locale);
  const [t, order, common, contact] = await Promise.all([
    getTranslations("trackOrder"),
    getTranslations("order"),
    getTranslations("common"),
    getContactInfo(locale),
  ]);
  const e164 = contact.phone ? toE164(contact.phone) : null;
  const whatsapp = contact.whatsapp ? whatsappUrl(contact.whatsapp) : null;
  const link = "inline-flex min-h-11 items-center font-medium text-primary underline underline-offset-4";

  return (
    <div className="sf-container max-w-xl pb-16 pt-8">
      <h1 className="text-[28px] font-semibold leading-10 tracking-tight text-heading lg:text-[36px]">{t("title")}</h1>
      <p className="mb-6 mt-2 text-[15px]">{t("intro")}</p>
      <div className="sf-surface p-5 sm:p-6"><TrackOrderForm /></div>

      <section className="mt-6 rounded-card border border-line bg-soft p-5">
        <h2 className="mb-1 text-lg font-semibold text-heading">{order("helpTitle")}</h2>
        <p className="text-[15px]">{order("helpText")}</p>
        <p className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-[15px]">
          {contact.phone && e164 ? <a href={`tel:${e164}`} className={link}>{formatPhone(contact.phone, locale)}</a> : null}
          {whatsapp ? <a href={whatsapp} className={link} rel="noopener">{order("whatsapp")}</a> : null}
        </p>
        <p className="mt-2 text-[15px]">
          {t("accountHint")} <Link href="/account/orders" className="text-primary underline">{common("orders")}</Link>
        </p>
      </section>
    </div>
  );
}
