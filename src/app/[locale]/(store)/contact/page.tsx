import type { Metadata } from "next";
import type { ReactNode } from "react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { ClockIcon, MailIcon, PhoneIcon, PinIcon } from "@/components/layout/Icons";
import { getContactInfo } from "@/features/content/settings";
import { isLocale } from "@/i18n/locales";
import { formatPhone, toE164, whatsappUrl } from "@/lib/contact";
import { getPublicEnv } from "@/lib/env";
import { pageMetadata } from "@/lib/seo/page-metadata";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = await getTranslations({ locale, namespace: "contactPage" });
  return pageMetadata({ siteUrl: getPublicEnv().NEXT_PUBLIC_SITE_URL, locale, path: "/contact", title: t("title"), description: t("intro") });
}

function Item({ icon, label, children }: { icon: ReactNode; label: string; children: ReactNode }) {
  return (
    <li className="flex gap-3 border-b border-line py-4">
      <span className="mt-0.5 text-primary">{icon}</span>
      <div><p className="text-sm text-muted">{label}</p><div className="text-base text-heading">{children}</div></div>
    </li>
  );
}

/** Contact details come from site settings (admin panel). Only details that exist are shown. */
export default async function ContactPage({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) return null;
  setRequestLocale(locale);
  const [t, nav, f, contact] = await Promise.all([
    getTranslations("contactPage"), getTranslations("nav"), getTranslations("footer"), getContactInfo(locale),
  ]);
  const e164 = contact.phone ? toE164(contact.phone) : null;
  const wa = contact.whatsapp ? whatsappUrl(contact.whatsapp) : null;
  const link = "text-primary underline";
  const external = { target: "_blank", rel: "noopener noreferrer", className: link } as const;
  const hasAny = contact.phone || contact.email || contact.address || contact.hours || contact.facebookUrl;

  return (
    <div className="mx-auto max-w-3xl px-5 pb-16 pt-4 lg:px-8">
      <Breadcrumbs items={[{ label: nav("home"), href: "/" }, { label: t("title") }]} />
      <h1 className="py-4 text-[28px] font-semibold leading-[38px] text-heading lg:text-4xl lg:leading-[46px]">{t("title")}</h1>
      {hasAny ? (
        <>
          <p className="mb-2">{t("intro")}</p>
          <ul>
            {contact.phone ? (
              <Item icon={<PhoneIcon />} label={f("phone")}>
                <a href={e164 ? `tel:${e164}` : undefined} className={link}>{formatPhone(contact.phone, locale)}</a>
                {wa ? <> <span aria-hidden="true">·</span> <a href={wa} {...external}>{f("whatsapp")}</a></> : null}
              </Item>
            ) : null}
            {contact.email ? <Item icon={<MailIcon />} label={f("email")}><a href={`mailto:${contact.email}`} className={link}>{contact.email}</a></Item> : null}
            {contact.address ? <Item icon={<PinIcon />} label={t("address")}>{contact.address}</Item> : null}
            {contact.hours ? <Item icon={<ClockIcon />} label={f("hours")}>{contact.hours}</Item> : null}
            {contact.facebookUrl ? <Item icon={<span className="inline-block h-[22px] w-[22px]" />} label={f("facebook")}><a href={contact.facebookUrl} {...external}>{f("facebook")}</a></Item> : null}
          </ul>
        </>
      ) : (
        <p>{t("empty")}</p>
      )}
    </div>
  );
}
