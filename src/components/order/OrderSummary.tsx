import Image from "next/image";
import { useLocale } from "next-intl";
import { CartTotals } from "@/components/cart/CartTotals";
import type { Totals } from "@/features/cart/pricing";
import type { Locale } from "@/i18n/locales";
import type { MediaImage } from "@/lib/media";
import { formatNumber, formatTaka } from "@/lib/format";

export interface SummaryItem {
  key: string;
  name: string;
  label: string;
  quantity: number;
  lineTotalMinor: number;
  image?: MediaImage | null;
}

/** Items with their line totals, then subtotal, delivery and total. Shared by checkout and the order pages. */
export function OrderSummary({ items, totals, deliveryMinor, discountMinor = 0, hint = false }: {
  items: SummaryItem[];
  totals: Pick<Totals, "subtotalMinor" | "totalMinor" | "remainingForFreeMinor">;
  deliveryMinor: number;
  discountMinor?: number;
  hint?: boolean;
}) {
  const locale = useLocale() as Locale;
  return (
    <div>
      <ul className="divide-y divide-line">
        {items.map((item) => (
          <li key={item.key} className="flex items-center gap-3 py-3">
            {item.image !== undefined ? (
              <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-surface-muted ring-1 ring-line">
                {item.image ? <Image src={item.image.src} alt={item.image.alt} fill sizes="56px" className="object-contain" /> : null}
              </div>
            ) : null}
            <div className="min-w-0 flex-1">
              <p className="text-[15px] font-medium leading-6 text-heading">{item.name}</p>
              <p className="text-[13px] text-muted">{item.label} &times; {formatNumber(item.quantity, locale)}</p>
            </div>
            <p className="text-[15px] font-medium text-heading">{formatTaka(item.lineTotalMinor, locale)}</p>
          </li>
        ))}
      </ul>
      <div className="mt-2 border-t border-line pt-2">
        <CartTotals totals={totals} deliveryMinor={deliveryMinor} discountMinor={discountMinor} hint={hint} />
      </div>
    </div>
  );
}
