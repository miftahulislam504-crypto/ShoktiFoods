import Link from "next/link";
import { Empty, LinkButton, linkClass, Notice, PageHeader, smallButton, TableWrap, tableClass, tdClass, thClass, Tag } from "@/components/admin/ui";
import { adminT } from "@/features/admin/lang";
import { listAdminCategories } from "@/features/catalog/admin/category-queries";
import { moveCategoryAction } from "@/features/catalog/admin/category-actions";
import { formatNumber } from "@/lib/format";

export default async function AdminCategoriesPage({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  const sp = await searchParams;
  const { t, locale } = await adminT("admin.categories");
  const rows = await listAdminCategories();

  const move = (id: string, direction: "up" | "down", label: string) => (
    <form action={moveCategoryAction}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="direction" value={direction} />
      <button type="submit" className={smallButton} aria-label={label}>{label}</button>
    </form>
  );

  return (
    <>
      <PageHeader title={t("title")}><LinkButton href="/admin/categories/new">{t("new")}</LinkButton></PageHeader>
      <Notice saved={sp.saved} error={sp.error} />
      <p className="mb-3 text-sm text-muted">{t("orderHint")}</p>
      {rows.length === 0 ? <Empty>{t("empty")}</Empty> : (
        <TableWrap>
          <table className={tableClass}>
            <thead><tr><th className={thClass}>{t("name")}</th><th className={thClass}>{t("products")}</th><th className={thClass}>{t("status")}</th><th className={thClass}>{t("order")}</th></tr></thead>
            <tbody>
              {rows.map((c, i) => (
                <tr key={c.id}>
                  <td className={tdClass}>
                    <Link className={linkClass} href={`/admin/categories/${c.id}`}>{locale === "bn" ? c.name_bn : c.name_en}</Link>
                    <span className="block text-sm text-muted">{c.slug}{c.image ? "" : ` · ${t("noImage")}`}</span>
                  </td>
                  <td className={tdClass}>{formatNumber(c.products, locale)}</td>
                  <td className={tdClass}><Tag tone={c.status === "published" ? "good" : c.status === "archived" ? "warn" : "neutral"}>{t(`statuses.${c.status}`)}</Tag></td>
                  <td className={tdClass}>
                    <div className="flex gap-2">
                      {i > 0 ? move(c.id, "up", t("moveUp")) : null}
                      {i < rows.length - 1 ? move(c.id, "down", t("moveDown")) : null}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableWrap>
      )}
    </>
  );
}
