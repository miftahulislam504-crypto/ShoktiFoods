import Link from "next/link";
import { AdminPager } from "@/components/admin/AdminPager";
import { OrderFilterForm } from "@/components/admin/OrderFilterForm";
import { Empty, linkClass, PageHeader, smallButton, TableWrap, tableClass, tdClass, thClass, Tag } from "@/components/admin/ui";
import { adminT } from "@/features/admin/lang";
import { filterQuery, ORDER_PAGE_SIZE, parseOrderFilters } from "@/features/orders/admin-filters";
import { listOrders } from "@/features/orders/admin-queries";
import { formatDateTime, formatNumber, formatTaka } from "@/lib/format";
import { formatPhone } from "@/lib/contact";

export default async function AdminOrdersPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const filters = parseOrderFilters(await searchParams);
  const { t, locale } = await adminT("admin.orders");
  const { t: tOrder } = await adminT("order");
  const { rows, total } = await listOrders(filters);
  const query = filterQuery(filters);

  return (
    <>
      <PageHeader title={t("title")}>
        <a className={smallButton} href={`/admin/orders/export${query ? `?${query}` : ""}`}>{t("exportCsv")}</a>
      </PageHeader>
      <OrderFilterForm filters={filters} />
      <p className="mb-2 text-sm text-muted">{t("count", { count: formatNumber(total, locale) })}</p>
      {rows.length === 0 ? <Empty>{t("empty")}</Empty> : (
        <TableWrap>
          <table className={tableClass}>
            <thead>
              <tr>
                <th className={thClass}>{t("order")}</th>
                <th className={thClass}>{t("customer")}</th>
                <th className={thClass}>{t("payment")}</th>
                <th className={thClass}>{t("total")}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((o) => (
                <tr key={o.orderNo}>
                  <td className={tdClass}>
                    <Link className={linkClass} href={`/admin/orders/${o.orderNo}`}>{o.orderNo}</Link>
                    <span className="mt-1 block"><Tag>{tOrder(`status.${o.status}`)}</Tag></span>
                    <span className="block text-sm text-muted">{formatDateTime(o.createdAt, locale)}</span>
                  </td>
                  <td className={tdClass}>{o.customerName}<span className="block text-sm text-muted">{formatPhone(o.customerPhone, locale)}</span></td>
                  <td className={tdClass}>
                    {o.method ? tOrder(`method.${o.method}`) : "-"}
                    {o.paymentStatus ? <span className="block text-sm text-muted">{tOrder(`paymentStatus.${o.paymentStatus}`)}</span> : null}
                  </td>
                  <td className={tdClass}>{formatTaka(o.totalMinor, locale)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableWrap>
      )}
      <AdminPager page={filters.page} total={total} pageSize={ORDER_PAGE_SIZE} basePath="/admin/orders" query={query} />
    </>
  );
}
