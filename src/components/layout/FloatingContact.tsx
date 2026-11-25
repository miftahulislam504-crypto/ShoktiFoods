import { useTranslations } from "next-intl";
import { WhatsAppIcon } from "./Icons";

/**
 * The one floating contact button (WhatsApp). The link is built from the number saved in the admin panel,
 * so the layout only draws this when a valid number exists. On phones it sits above the bottom bar (see globals.css).
 */
export function FloatingContact({ href }: { href: string }) {
  const t = useTranslations("common");
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" aria-label={t("contactUs")} data-contact-fab
      className="fixed bottom-[calc(4.75rem+env(safe-area-inset-bottom))] right-4 z-20 inline-flex h-12 w-12 items-center justify-center rounded-full bg-primary text-white ring-2 ring-white transition-colors hover:bg-primary-dark lg:bottom-6 lg:right-6 lg:h-14 lg:w-14">
      <WhatsAppIcon className="h-6 w-6 lg:h-7 lg:w-7" />
    </a>
  );
}
