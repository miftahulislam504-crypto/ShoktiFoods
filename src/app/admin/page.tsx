import Link from "next/link";
import { Panel, PageHeader, linkClass, tableClass, tdClass, thClass, TableWrap, Tag, Empty } from "@/components/admin/ui";
import { loadDashboard } from "@/features/admin/dashboard";
import { adminT } from "@/features/admin/lang";
import { formatDateTime, formatNumber, formatTaka } from "@/lib/format";

export default async function AdminDashboardPage() {
  const { t, locale } = await adminT("admin.dashboard");
  const { t: tOrder } = await adminT("order");
  const { stats, recentOrders, recentChanges } = await loadDashboard();

  const cards = [
    { label: t("today"), value: stats.todayOrders, href: "/admin/orders" },
    { label: t("pending"), value: stats.pendingOrders, href: "/admin/orders?status=pending" },
    { label: t("toShip"), value: stats.toShipOrders, href: "/admin/orders?status=confirmed" },
    { label: t("unverified"), value: stats.unverifiedPayments, href: "/admin/orders?payment=pending_verification" },
    { label: t("lowStock"), value: stats.lowStock, href: "/admin/inventory?low=1" },
    { label: t("pendingReviews"), value: stats.pendingReviews, href: "/admin/reviews?status=pending" },
  ];
  const sales = [
    { label: t("salesToday"), value: stats.salesTodayMinor },
    { label: t("sales7d"), value: stats.sales7dMinor },
    { label: t("sales30d"), value: stats.sales30dMinor },
    { label: t("salesTotal"), value: stats.salesTotalMinor },
  ];

  return (
    <>
      <PageHeader title={t("title")} />
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
        {cards.map((card) => (
          <li key={card.label}>
            <Link href={card.href} className="block rounded-card border border-line p-4 hover:bg-sage">
              <span className="block text-3xl font-semibold text-heading">{formatNumber(card.value, locale)}</span>
              <span className="text-sm text-muted">{card.label}</span>
            </Link>
          </li>
        ))}
      </ul>

      <Panel title={t("sales")} className="mt-6">
        <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {sales.map((s) => (
            <div key={s.label}>
              <dt className="text-sm text-muted">{s.label}</dt>
              <dd className="text-xl font-semibold text-heading">{formatTaka(s.value, locale)}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-3 text-sm text-muted">{t("salesNote", { total: formatNumber(stats.totalOrders, locale) })}</p>
      </Panel>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Panel title={t("recentOrders")}>
          {recentOrders.length === 0 ? <Empty>{t("noOrders")}</Empty> : (
            <TableWrap>
              <table className={tableClass}>
                <thead><tr><th className={thClass}>{t("order")}</th><th className={thClass}>{t("customer")}</th><th className={thClass}>{t("total")}</th></tr></thead>
                <tbody>
                  {recentOrders.map((o) => (
                    <tr key={o.orderNo}>
                      <td className={tdClass}><Link className={linkClass} href={`/admin/orders/${o.orderNo}`}>{o.orderNo}</Link><span className="block"><Tag>{tOrder(`status.${o.status}`)}</Tag></span></td>
                      <td className={tdClass}>{o.customerName}<span className="block text-sm text-muted">{formatDateTime(o.createdAt, locale)}</span></td>
                      <td className={tdClass}>{formatTaka(o.totalMinor, locale)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </TableWrap>
          )}
        </Panel>

        <Panel title={t("recentActivity")}>
          {recentChanges.length === 0 ? <Empty>{t("noActivity")}</Empty> : (
            <ul className="divide-y divide-line">
              {recentChanges.map((c, i) => (
                <li key={`${c.orderNo}-${i}`} className="py-2.5 text-[15px]">
                  <Link className={linkClass} href={`/admin/orders/${c.orderNo}`}>{c.orderNo}</Link>{" "}
                  {c.from ? t("changed", { from: tOrder(`status.${c.from}`), to: tOrder(`status.${c.to}`) }) : t("placed")}
                  <span className="block text-sm text-muted">{formatDateTime(c.at, locale)}</span>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </>
  );
}
