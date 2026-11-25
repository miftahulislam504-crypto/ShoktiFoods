import Link from "next/link";
import { AdminPager } from "@/components/admin/AdminPager";
import { StockForms } from "@/components/admin/StockForms";
import { Empty, linkClass, PageHeader, smallButton, Tag } from "@/components/admin/ui";
import { Field } from "@/components/ui/Field";
import { CheckField } from "@/components/admin/Bilingual";
import { adminT } from "@/features/admin/lang";
import { INVENTORY_PAGE_SIZE, listInventory } from "@/features/catalog/admin/inventory-queries";
import { cleanSearch } from "@/features/orders/admin-filters";
import { formatNumber } from "@/lib/format";

type Params = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

export default async function AdminInventoryPage({ searchParams }: { searchParams: Promise<Params> }) {
  const sp = await searchParams;
  const { t, locale } = await adminT("admin.inventory");
  const q = cleanSearch(one(sp.q));
  const low = one(sp.low) === "1";
  const page = Math.max(1, Number.parseInt(one(sp.page), 10) || 1);
  const { rows, total } = await listInventory({ q, low, page, locale });
  const query = new URLSearchParams(Object.entries({ q, low: low ? "1" : "" }).filter(([, v]) => v)).toString();

  return (
    <>
      <PageHeader title={t("title")}><Link className={smallButton} href="/admin/inventory/history">{t("history")}</Link></PageHeader>
      <form method="get" className="mb-5 grid gap-3 rounded-card border border-line p-4 sm:grid-cols-[2fr_1fr_auto]">
        <Field name="q" label={t("search")} defaultValue={q} maxLength={40} />
        <div className="flex items-end"><CheckField name="low" label={t("onlyLow")} checked={low} /></div>
        <div className="flex items-end"><button type="submit" className={`${smallButton} min-h-11 px-5`}>{t("apply")}</button></div>
      </form>
      <p className="mb-2 text-sm text-muted">{t("rule")}</p>
      {rows.length === 0 ? <Empty>{t("empty")}</Empty> : (
        <ul className="space-y-3">
          {rows.map((r) => (
            <li key={r.variantId} className="rounded-card border border-line p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <Link className={linkClass} href={`/admin/products/${r.productId}`}>{r.product}</Link>
                  <p className="text-sm text-muted">{r.label} &middot; {r.sku}{r.active ? "" : ` · ${t("inactive")}`}</p>
                </div>
                <dl className="flex gap-5 text-center">
                  <div><dt className="text-xs text-muted">{t("onHand")}</dt><dd className="text-lg font-semibold text-heading">{formatNumber(r.quantity, locale)}</dd></div>
                  <div><dt className="text-xs text-muted">{t("reserved")}</dt><dd className="text-lg font-semibold text-heading">{formatNumber(r.reserved, locale)}</dd></div>
                  <div><dt className="text-xs text-muted">{t("available")}</dt><dd className="text-lg font-semibold text-heading">{formatNumber(r.available, locale)}</dd></div>
                </dl>
                {r.low ? <Tag tone="warn">{t("lowTag")}</Tag> : null}
              </div>
              <details className="mt-2">
                <summary className="min-h-9 cursor-pointer py-1 text-sm font-medium text-primary">{t("adjust")}</summary>
                <StockForms variantId={r.variantId} threshold={r.threshold} available={r.available} />
              </details>
            </li>
          ))}
        </ul>
      )}
      <AdminPager page={page} total={total} pageSize={INVENTORY_PAGE_SIZE} basePath="/admin/inventory" query={query} />
    </>
  );
}
