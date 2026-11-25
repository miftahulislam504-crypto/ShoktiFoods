import Link from "next/link";
import { AdminPager } from "@/components/admin/AdminPager";
import { Empty, PageHeader, smallButton, TableWrap, tableClass, tdClass, thClass } from "@/components/admin/ui";
import { adminT } from "@/features/admin/lang";
import { listMovements, MOVEMENT_PAGE_SIZE } from "@/features/catalog/admin/inventory-queries";
import { formatDateTime, formatNumber } from "@/lib/format";

export default async function StockHistoryPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const sp = await searchParams;
  const { t, locale } = await adminT("admin.inventory");
  const page = Math.max(1, Number.parseInt(sp.page ?? "1", 10) || 1);
  const { rows, total } = await listMovements(page);
  return (
    <>
      <PageHeader title={t("historyTitle")}><Link className={smallButton} href="/admin/inventory">{t("backToStock")}</Link></PageHeader>
      {rows.length === 0 ? <Empty>{t("noHistory")}</Empty> : (
        <TableWrap>
          <table className={tableClass}>
            <thead><tr><th className={thClass}>{t("when")}</th><th className={thClass}>SKU</th><th className={thClass}>{t("change")}</th><th className={thClass}>{t("reasonLabel")}</th><th className={thClass}>{t("by")}</th></tr></thead>
            <tbody>
              {rows.map((m) => (
                <tr key={m.id}>
                  <td className={tdClass}>{formatDateTime(m.at, locale)}</td>
                  <td className={tdClass}>{m.sku}</td>
                  <td className={tdClass}>{m.delta > 0 ? "+" : ""}{formatNumber(m.delta, locale)}<span className="block text-sm text-muted">{t("after", { quantity: formatNumber(m.after, locale) })}</span></td>
                  <td className={tdClass}>{t(`reason.${m.reason}`)}{m.note ? <span className="block text-sm text-muted">{m.note}</span> : null}</td>
                  <td className={tdClass}>{m.by ?? "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableWrap>
      )}
      <AdminPager page={page} total={total} pageSize={MOVEMENT_PAGE_SIZE} basePath="/admin/inventory/history" query="" />
    </>
  );
}
