import { useTranslations } from "next-intl";
import type { ContactInfo } from "@/features/content/settings";
import type { Locale } from "@/i18n/locales";
import { formatPhone, toE164, whatsappUrl } from "@/lib/contact";
import { ClockIcon, FacebookIcon, MailIcon, PhoneIcon, PinIcon, WhatsAppIcon } from "./Icons";

const external = { target: "_blank", rel: "noopener noreferrer" } as const;
const circle =
  "inline-flex h-11 w-11 items-center justify-center rounded-full border border-line text-primary transition-colors hover:border-primary hover:bg-primary hover:text-white";

/** Round icon buttons for the channels the shop actually has (Facebook page, WhatsApp number). Draws nothing if neither is set. */
export function FooterSocial({ contact }: { contact: ContactInfo }) {
  const t = useTranslations("footer");
  const wa = contact.whatsapp ? whatsappUrl(contact.whatsapp) : null;
  if (!contact.facebookUrl && !wa) return null;
  return (
    <ul className="mt-5 flex gap-2.5">
      {contact.facebookUrl ? (
        <li><a href={contact.facebookUrl} {...external} aria-label={t("followUs")} className={circle}><FacebookIcon className="h-5 w-5" /></a></li>
      ) : null}
      {wa ? (
        <li><a href={wa} {...external} aria-label={t("messageUs")} className={circle}><WhatsAppIcon className="h-5 w-5" /></a></li>
      ) : null}
    </ul>
  );
}

interface ContactProps {
  contact: ContactInfo;
  locale: Locale;
  headingClass: string;
  linkClass: string;
}

/** "Get in touch": address, phone, e-mail and opening hours, each with an icon, only when filled in. */
export function FooterContact({ contact, locale, headingClass, linkClass }: ContactProps) {
  const t = useTranslations("footer");
  const e164 = contact.phone ? toE164(contact.phone) : null;
  const rows = [
    contact.address ? { key: "address", Icon: PinIcon, node: <span className="leading-7">{contact.address}</span> } : null,
    contact.phone
      ? { key: "phone", Icon: PhoneIcon, node: <a href={e164 ? `tel:${e164}` : undefined} className={linkClass}>{formatPhone(contact.phone, locale)}</a> }
      : null,
    contact.email ? { key: "email", Icon: MailIcon, node: <a href={`mailto:${contact.email}`} className={`${linkClass} break-all`}>{contact.email}</a> } : null,
    contact.hours ? { key: "hours", Icon: ClockIcon, node: <span className="leading-7">{contact.hours}</span> } : null,
  ].filter((row) => row !== null);
  if (rows.length === 0) return null;
  return (
    <section aria-labelledby="footer-contact" className="col-span-2 lg:col-span-1">
      <h2 id="footer-contact" className={headingClass}>{t("getInTouch")}</h2>
      <ul className="space-y-1.5">
        {rows.map(({ key, Icon, node }) => (
          <li key={key} className="flex items-start gap-3">
            <Icon className="mt-[7px] h-5 w-5 shrink-0 text-primary" />
            {node}
          </li>
        ))}
      </ul>
    </section>
  );
}
