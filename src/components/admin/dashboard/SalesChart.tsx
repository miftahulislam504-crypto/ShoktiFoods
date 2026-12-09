import type { CSSProperties } from "react";
import { niceCeil, type DayTotal } from "@/features/admin/dashboard-charts";
import { adminT } from "@/features/admin/lang";
import { formatNumber, formatTaka } from "@/lib/format";

/**
 * Daily sales for the last 14 days as plain HTML bars (no chart library, no client script). The tallest day is gold.
 * Hover, or tap a bar, to see the exact figure; every bar also carries the same text for screen readers.
 */
export async function SalesChart({ days }: { days: DayTotal[] }) {
  const { t, locale } = await adminT("admin.dashboard");
  const intl = locale === "bn" ? "bn-BD" : "en-US";
  const dayOf = new Intl.DateTimeFormat(intl, { day: "numeric", timeZone: "UTC" });
  const monthOf = new Intl.DateTimeFormat(intl, { month: "short", timeZone: "UTC" });
  const compact = new Intl.NumberFormat(intl, { notation: "compact", maximumFractionDigits: 1 });

  const peak = Math.max(0, ...days.map((d) => d.totalMinor));
  const max = niceCeil(peak);
  const total = days.reduce((sum, d) => sum + d.totalMinor, 0);
  const orders = days.reduce((sum, d) => sum + d.orders, 0);

  return (
    <figure aria-label={t("chartLabel")}>
      <figcaption className="mb-4 text-sm text-muted">
        {t("chartSummary", { orders: formatNumber(orders, locale), total: formatTaka(total, locale) })}
      </figcaption>
      <div className="admin-chart">
        <div className="admin-grid" aria-hidden="true">
          {[1, 0.5, 0].map((f) => (
            <span key={f} className="admin-grid-line" style={{ bottom: `${f * 100}%` }}>
              <span>{compact.format((max * f) / 100)}</span>
            </span>
          ))}
        </div>
        <ol className="admin-bars">
          {days.map((d, i) => {
            const date = new Date(`${d.day}T00:00:00Z`);
            const amount = formatTaka(d.totalMinor, locale);
            const detail = `${dayOf.format(date)} ${monthOf.format(date)} · ${t("chartOrders", { count: formatNumber(d.orders, locale) })}`;
            return (
              <li
                key={d.day}
                tabIndex={0}
                className="admin-bar"
                aria-label={`${detail}, ${amount}`}
                data-empty={d.totalMinor === 0 ? "" : undefined}
                data-peak={peak > 0 && d.totalMinor === peak ? "" : undefined}
                data-align={i < 3 ? "start" : i >= days.length - 3 ? "end" : undefined}
                style={{ "--h": `${(d.totalMinor / max) * 100}%`, "--i": i } as CSSProperties}
              >
                <span className="admin-bar-track">
                  <span className="admin-bar-fill">
                    <span className="admin-tip" aria-hidden="true"><strong>{amount}</strong><span>{detail}</span></span>
                  </span>
                </span>
                <span className="admin-bar-day" aria-hidden="true">
                  <span>{dayOf.format(date)}</span>
                  {i === 0 || d.day.endsWith("-01") ? <span>{monthOf.format(date)}</span> : null}
                </span>
              </li>
            );
          })}
        </ol>
      </div>
      {peak === 0 ? <p className="mt-3 text-center text-sm text-muted">{t("chartEmpty")}</p> : null}
    </figure>
  );
}
