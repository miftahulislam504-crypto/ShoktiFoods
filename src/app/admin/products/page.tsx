import Link from "next/link";
import { AdminPager } from "@/components/admin/AdminPager";
import { Empty, LinkButton, linkClass, PageHeader, smallButton, TableWrap, tableClass, tdClass, thClass, Tag } from "@/components/admin/ui";
import { Field } from "@/components/ui/Field";
import { SelectField } from "@/components/ui/FieldControls";
import { adminT } from "@/features/admin/lang";
import { listAdminProducts, listCategoryOptions, parseProductFilters, PRODUCT_PAGE_SIZE, PUBLISH_STATUSES } from "@/features/catalog/admin/queries";
import { formatNumber, formatTaka } from "@/lib/format";

export default async function AdminProductsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const f = parseProductFilters(await searchParams);
  const { t, locale } = await adminT("admin.products");
  const [{ rows, total }, categories] = await Promise.all([listAdminProducts(f), listCategoryOptions()]);
  const query = new URLSearchParams(Object.entries({ q: f.q, status: f.status ?? "", category: f.category ?? "" }).filter(([, v]) => v)).toString();

  return (
    <>
      <PageHeader title={t("title")}><LinkButton href="/admin/products/new">{t("new")}</LinkButton></PageHeader>
      <form method="get" className="mb-5 grid gap-3 rounded-card border border-line p-4 sm:grid-cols-2 lg:grid-cols-4">
        <Field name="q" label={t("search")} defaultValue={f.q} maxLength={40} />
        <SelectField name="status" label={t("statusLabel")} placeholder={t("all")} defaultValue={f.status ?? ""}
          options={PUBLISH_STATUSES.map((s) => ({ value: s, label: t(`status.${s}`) }))} />
        <SelectField name="category" label={t("category")} placeholder={t("all")} defaultValue={f.category ?? ""}
          options={categories.map((c) => ({ value: c.id, label: locale === "bn" ? c.nameBn : c.nameEn }))} />
        <div className="flex items-end gap-2">
          <button type="submit" className={`${smallButton} min-h-11 px-5`}>{t("apply")}</button>
          <Link href="/admin/products" className={`${smallButton} min-h-11 px-5`}>{t("reset")}</Link>
        </div>
      </form>
      {rows.length === 0 ? <Empty>{t("empty")}</Empty> : (
        <TableWrap>
          <table className={tableClass}>
            <thead><tr><th className={thClass}>{t("name")}</th><th className={thClass}>{t("category")}</th><th className={thClass}>{t("variants")}</th><th className={thClass}>{t("statusLabel")}</th></tr></thead>
            <tbody>
              {rows.map((p) => (
                <tr key={p.id}>
                  <td className={tdClass}>
                    <Link className={linkClass} href={`/admin/products/${p.id}`}>{locale === "bn" ? p.nameBn : p.nameEn}</Link>
                    <span className="block text-sm text-muted">{p.slug}{p.featured ? ` · ${t("featured")}` : ""}</span>
                  </td>
                  <td className={tdClass}>{p.category}</td>
                  <td className={tdClass}>{formatNumber(p.variants, locale)}{p.fromMinor !== null ? <span className="block text-sm text-muted">{t("from", { price: formatTaka(p.fromMinor, locale) })}</span> : null}</td>
                  <td className={tdClass}><Tag tone={p.status === "published" ? "good" : p.status === "archived" ? "warn" : "neutral"}>{t(`status.${p.status}`)}</Tag></td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableWrap>
      )}
      <AdminPager page={f.page} total={total} pageSize={PRODUCT_PAGE_SIZE} basePath="/admin/products" query={query} />
    </>
  );
}
