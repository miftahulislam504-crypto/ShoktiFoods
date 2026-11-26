"use client";

import { useEffect, useRef } from "react";
import { useLocale, useTranslations } from "next-intl";
import { OrderInfo } from "@/components/order/OrderInfo";
import { OrderSummary } from "@/components/order/OrderSummary";
import { StatusBadge } from "@/components/order/StatusBadge";
import type { OrderView } from "@/features/orders/order-view";
import type { Locale } from "@/i18n/locales";
import { formatDateTime } from "@/lib/format";

/** Where one order stands: status, a plain sentence, items and totals, payment and dated progress. No delivery address (see toTrackingView). */
export function TrackResult({ order }: { order: OrderView }) {
  const t = useTranslations("trackOrder");
  const o = useTranslations("order");
  const locale = useLocale() as Locale;
  const heading = useRef<HTMLHeadingElement>(null);
  // The result appears below the form: move focus to it so a screen reader announces it.
  useEffect(() => heading.current?.focus(), []);

  return (
    <section aria-labelledby="track-result" className="mt-8 border-t border-line pt-8">
      <h2 id="track-result" ref={heading} tabIndex={-1} className="text-2xl font-semibold text-heading outline-none focus-visible:underline">
        {o("orderNumber", { number: order.orderNo })}
      </h2>
      <p className="mt-2 flex flex-wrap items-center gap-2">
        <StatusBadge status={order.status} />
        <span className="text-sm text-muted">{t("placedOn", { date: formatDateTime(order.createdAt, locale) })}</span>
      </p>
      <p className="mt-4 rounded-card bg-soft p-4 text-[15px] text-heading">{t(`statusNote.${order.status}`)}</p>
      <div className="mt-8 grid gap-8">
        <OrderSummary
          items={order.items.map((i) => ({ key: i.sku, name: i.name, label: i.label, quantity: i.quantity, lineTotalMinor: i.lineTotalMinor }))}
          totals={{ subtotalMinor: order.subtotalMinor, totalMinor: order.totalMinor, remainingForFreeMinor: null }}
          deliveryMinor={order.deliveryMinor} discountMinor={order.discountMinor} />
        <OrderInfo order={order} hideDelivery />
      </div>
    </section>
  );
}
