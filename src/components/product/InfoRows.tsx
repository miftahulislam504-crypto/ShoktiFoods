import { getLocale, getTranslations } from "next-intl/server";
import { RETURN_WINDOW_DAYS } from "@/features/content/policy";
import type { DeliveryInfo } from "@/features/content/settings";
import type { Locale } from "@/i18n/locales";
import { formatTaka } from "@/lib/format";

interface Props {
  delivery: DeliveryInfo | null;
  wallets: { bkash: boolean; nagad: boolean };
}

const row = "flex justify-between gap-4 border-b border-line py-3 text-[15px] last:border-0";

/** Delivery, payment and return facts. Charges come from site settings; nothing is shown that the business does not offer. */
export async function InfoRows({ delivery, wallets }: Props) {
  const locale = (await getLocale()) as Locale;
  const t = await getTranslations("product");
  const walletNames = [wallets.bkash ? "bKash" : null, wallets.nagad ? "Nagad" : null].filter(Boolean).join(", ");
  const charge = delivery ? formatTaka(delivery.chargeMinor, locale) : null;
  const threshold = delivery?.freeThresholdMinor ? formatTaka(delivery.freeThresholdMinor, locale) : null;

  return (
    <dl className="sf-surface mt-5 px-5 py-1">
      {charge ? (
        <div className={row}>
          <dt className="font-semibold text-heading">{t("delivery")}</dt>
          <dd className="text-right">{threshold ? t("deliveryValue", { charge, threshold }) : t("deliveryFlat", { charge })}</dd>
        </div>
      ) : null}
      <div className={row}>
        <dt className="font-semibold text-heading">{t("payment")}</dt>
        <dd className="text-right">{walletNames ? t("paymentCodWallets", { wallets: walletNames }) : t("paymentCod")}</dd>
      </div>
      <div className={row}>
        <dt className="font-semibold text-heading">{t("returns")}</dt>
        <dd className="text-right">{t("returnValue", { days: RETURN_WINDOW_DAYS })}</dd>
      </div>
    </dl>
  );
}
