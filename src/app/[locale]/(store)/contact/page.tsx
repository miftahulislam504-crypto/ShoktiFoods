import type { Metadata } from "next";
import type { ReactNode } from "react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { ClockIcon, FacebookIcon, MailIcon, PhoneIcon, PinIcon } from "@/components/layout/Icons";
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
    <li className="flex gap-4 border-b border-line px-5 py-4 last:border-0">
      <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-soft text-primary">{icon}</span>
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
  const link = "font-medium text-primary underline underline-offset-4";
  const external = { target: "_blank", rel: "noopener noreferrer", className: link } as const;
  const hasAny = contact.phone || contact.email || contact.address || contact.hours || contact.facebookUrl;

  return (
    <div className="sf-container max-w-3xl pb-16 pt-4">
      <Breadcrumbs items={[{ label: nav("home"), href: "/" }, { label: t("title") }]} />
      <h1 className="py-5 text-[28px] font-semibold leading-[38px] tracking-tight text-heading lg:py-7 lg:text-[38px] lg:leading-[48px]">{t("title")}</h1>
      {hasAny ? (
        <>
          <p className="mb-4">{t("intro")}</p>
          <ul className="sf-surface overflow-hidden">
            {contact.phone ? (
              <Item icon={<PhoneIcon />} label={f("phone")}>
                <a href={e164 ? `tel:${e164}` : undefined} className={link}>{formatPhone(contact.phone, locale)}</a>
                {wa ? <> <span aria-hidden="true">·</span> <a href={wa} {...external}>{f("whatsapp")}</a></> : null}
              </Item>
            ) : null}
            {contact.email ? <Item icon={<MailIcon />} label={f("email")}><a href={`mailto:${contact.email}`} className={link}>{contact.email}</a></Item> : null}
            {contact.address ? <Item icon={<PinIcon />} label={t("address")}>{contact.address}</Item> : null}
            {contact.hours ? <Item icon={<ClockIcon />} label={f("hours")}>{contact.hours}</Item> : null}
            {contact.facebookUrl ? <Item icon={<FacebookIcon />} label={f("facebook")}><a href={contact.facebookUrl} {...external}>{f("facebook")}</a></Item> : null}
          </ul>
        </>
      ) : (
        <p>{t("empty")}</p>
      )}
    </div>
  );
}
