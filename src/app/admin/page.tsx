import Link from "next/link";
import { AdminIcon } from "@/components/admin/AdminIcons";
import { SalesChart } from "@/components/admin/dashboard/SalesChart";
import { StatCard, type StatTone } from "@/components/admin/dashboard/StatCard";
import { TopProducts } from "@/components/admin/dashboard/TopProducts";
import { Empty, LinkButton, Panel, PageHeader, StatusPill, linkClass } from "@/components/admin/ui";
import { loadDashboard } from "@/features/admin/dashboard";
import { adminT } from "@/features/admin/lang";
import { formatDateTime, formatNumber, formatTaka } from "@/lib/format";

/** Terracotta when something is waiting for a person, calm green when the number is zero. */
const attention = (n: number): StatTone => (n > 0 ? "terracotta" : "green");

export default async function AdminDashboardPage() {
  const { t, locale } = await adminT("admin.dashboard");
  const { t: tOrder } = await adminT("order");
  const { stats, recentOrders, recentChanges, daily, top } = await loadDashboard();
  const n = (value: number) => formatNumber(value, locale);

  return (
    <>
      <PageHeader title={t("title")} subtitle={t("subtitle")}>
        <LinkButton href="/admin/orders">{t("allOrders")}</LinkButton>
        <Link href="/admin/products/new" className="sf-gloss inline-flex min-h-9 items-center gap-1.5 rounded-control border border-primary bg-primary px-3.5 text-sm font-medium text-white transition duration-300 hover:bg-primary-dark active:scale-95">
          <AdminIcon name="plus" className="h-4 w-4" />{t("newProduct")}
        </Link>
      </PageHeader>

      <ul className="sf-stagger grid grid-cols-2 gap-3 lg:grid-cols-4 [&>li]:min-w-0">
        <li><StatCard featured href="/admin/orders" icon="wallet" label={t("salesToday")} value={formatTaka(stats.salesTodayMinor, locale)} /></li>
        <li><StatCard href="/admin/orders" icon="trend" tone="leaf" label={t("sales7d")} value={formatTaka(stats.sales7dMinor, locale)} /></li>
        <li><StatCard href="/admin/orders" icon="trend" tone="gold" label={t("sales30d")} value={formatTaka(stats.sales30dMinor, locale)} /></li>
        <li><StatCard href="/admin/orders" icon="receipt" label={t("salesTotal")} value={formatTaka(stats.salesTotalMinor, locale)} /></li>
      </ul>
      <ul className="sf-stagger mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6 [&>li]:min-w-0">
        <li><StatCard href="/admin/orders" icon="orders" label={t("today")} value={n(stats.todayOrders)} /></li>
        <li><StatCard href="/admin/orders?status=pending" icon="clock" tone={attention(stats.pendingOrders)} label={t("pending")} value={n(stats.pendingOrders)} /></li>
        <li><StatCard href="/admin/orders?status=confirmed" icon="truck" tone="gold" label={t("toShip")} value={n(stats.toShipOrders)} /></li>
        <li><StatCard href="/admin/orders?payment=pending_verification" icon="card" tone={attention(stats.unverifiedPayments)} label={t("unverified")} value={n(stats.unverifiedPayments)} /></li>
        <li><StatCard href="/admin/inventory?low=1" icon="alert" tone={attention(stats.lowStock)} label={t("lowStock")} value={n(stats.lowStock)} /></li>
        <li><StatCard href="/admin/reviews?status=pending" icon="reviews" tone="gold" label={t("pendingReviews")} value={n(stats.pendingReviews)} /></li>
      </ul>
      <p className="mt-3 text-sm text-muted">{t("salesNote", { total: n(stats.totalOrders) })}</p>

      <div className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
        <Panel title={t("chartTitle")}><SalesChart days={daily} /></Panel>
        <Panel title={t("topTitle")}><TopProducts items={top} /></Panel>
      </div>

      <div className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
        <Panel title={t("recentOrders")} action={<Link href="/admin/orders" className={`${linkClass} text-sm`}>{t("viewAll")}</Link>}>
          {recentOrders.length === 0 ? <Empty>{t("noOrders")}</Empty> : (
            <ul className="sf-stagger -mx-2 divide-y divide-line/70">
              {recentOrders.map((o) => (
                <li key={o.orderNo}>
                  <Link href={`/admin/orders/${o.orderNo}`} className="admin-row flex min-h-14 items-center gap-3 rounded-control px-2 py-3">
                    <span aria-hidden="true" className="admin-chip text-sm font-semibold" data-size="sm" data-shape="round" data-tone="green">{Array.from(o.customerName.trim())[0] ?? "?"}</span>
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center gap-x-2 gap-y-1"><span className="font-medium text-primary">{o.orderNo}</span><StatusPill status={o.status}>{tOrder(`status.${o.status}`)}</StatusPill></span>
                      <span className="block truncate text-sm text-muted">{o.customerName} · {formatDateTime(o.createdAt, locale)}</span>
                    </span>
                    <span className="shrink-0 font-semibold text-heading">{formatTaka(o.totalMinor, locale)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel title={t("recentActivity")}>
          {recentChanges.length === 0 ? <Empty>{t("noActivity")}</Empty> : (
            <ul className="admin-timeline sf-stagger space-y-3">
              {recentChanges.map((c, i) => (
                <li key={`${c.orderNo}-${i}`} className="text-[15px]">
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
