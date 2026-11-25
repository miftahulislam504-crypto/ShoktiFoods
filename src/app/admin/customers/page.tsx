import { AdminPager } from "@/components/admin/AdminPager";
import { Empty, linkClass, PageHeader, smallButton, TableWrap, tableClass, tdClass, thClass } from "@/components/admin/ui";
import { Field } from "@/components/ui/Field";
import { adminT } from "@/features/admin/lang";
import { CUSTOMER_PAGE_SIZE, listCustomers } from "@/features/admin/customers";
import { cleanSearch } from "@/features/orders/admin-filters";
import { formatPhone } from "@/lib/contact";
import { formatDateTime, formatNumber, formatTaka } from "@/lib/format";

export default async function AdminCustomersPage({ searchParams }: { searchParams: Promise<{ q?: string; page?: string }> }) {
  const sp = await searchParams;
  const { t, locale } = await adminT("admin.customers");
  const q = cleanSearch(sp.q ?? "");
  const page = Math.max(1, Number.parseInt(sp.page ?? "1", 10) || 1);
  const { rows, total } = await listCustomers(q, page);
  return (
    <>
      <PageHeader title={t("title")} />
      <form method="get" className="mb-5 flex flex-wrap items-end gap-3 rounded-card border border-line p-4">
        <div className="min-w-[220px] flex-1"><Field name="q" label={t("search")} defaultValue={q} maxLength={40} /></div>
        <button type="submit" className={`${smallButton} min-h-11 px-5`}>{t("apply")}</button>
      </form>
      <p className="mb-2 text-sm text-muted">{t("count", { count: formatNumber(total, locale) })}</p>
      {rows.length === 0 ? <Empty>{t("empty")}</Empty> : (
        <TableWrap>
          <table className={tableClass}>
            <thead><tr><th className={thClass}>{t("customer")}</th><th className={thClass}>{t("orders")}</th><th className={thClass}>{t("spent")}</th><th className={thClass}>{t("lastOrder")}</th></tr></thead>
            <tbody>
              {rows.map((c) => (
                <tr key={c.phone}>
                  <td className={tdClass}>{c.name}<span className="block text-sm text-muted">{formatPhone(c.phone, locale)}{c.email ? ` · ${c.email}` : ""}</span></td>
                  <td className={tdClass}><a className={linkClass} href={`/admin/orders?q=${c.phone}`}>{formatNumber(c.orders, locale)}</a></td>
                  <td className={tdClass}>{formatTaka(c.spentMinor, locale)}</td>
                  <td className={tdClass}>{formatDateTime(c.lastOrderAt, locale)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableWrap>
      )}
      <AdminPager page={page} total={total} pageSize={CUSTOMER_PAGE_SIZE} basePath="/admin/customers" query={q ? `q=${encodeURIComponent(q)}` : ""} />
    </>
  );
}
