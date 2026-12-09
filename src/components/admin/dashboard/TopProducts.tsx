import { Empty } from "@/components/admin/ui";
import type { TopProduct } from "@/features/admin/dashboard-charts";
import { adminT } from "@/features/admin/lang";
import { formatNumber, formatTaka } from "@/lib/format";

/** Best sellers of the last 30 days: rank, name, units, money, and a meter relative to the best one. */
export async function TopProducts({ items }: { items: TopProduct[] }) {
  const { t, locale } = await adminT("admin.dashboard");
  if (items.length === 0) return <Empty>{t("noTop")}</Empty>;
  const best = items[0].totalMinor || 1;
  return (
    <ol className="sf-stagger space-y-4">
      {items.map((p, i) => (
        <li key={p.nameEn} className="flex items-start gap-3">
          <span className="admin-rank" data-first={i === 0 ? "" : undefined}>{formatNumber(i + 1, locale)}</span>
          <div className="min-w-0 flex-1">
            <div className="flex items-baseline justify-between gap-3">
              <p className="truncate font-medium text-heading">{locale === "bn" ? p.nameBn : p.nameEn}</p>
              <p className="shrink-0 text-sm font-semibold text-heading">{formatTaka(p.totalMinor, locale)}</p>
            </div>
            <p className="text-sm text-muted">{t("topUnits", { count: formatNumber(p.quantity, locale) })}</p>
            <span className="admin-meter mt-1.5" aria-hidden="true"><span style={{ width: `${(p.totalMinor / best) * 100}%` }} /></span>
          </div>
        </li>
      ))}
    </ol>
  );
}
