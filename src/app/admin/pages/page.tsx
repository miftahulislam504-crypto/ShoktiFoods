import Link from "next/link";
import { Empty, LinkButton, linkClass, Notice, PageHeader, TableWrap, tableClass, tdClass, thClass, Tag } from "@/components/admin/ui";
import { adminT } from "@/features/admin/lang";
import { listAdminPages } from "@/features/content/admin/queries";
import { formatDateTime } from "@/lib/format";

export default async function AdminPagesPage({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  const sp = await searchParams;
  const { t, locale } = await adminT("admin.pages");
  const rows = await listAdminPages();
  return (
    <>
      <PageHeader title={t("title")}><LinkButton href="/admin/pages/new">{t("new")}</LinkButton></PageHeader>
      <Notice saved={sp.saved} error={sp.error} />
      <p className="mb-3 text-sm text-muted">{t("hint")}</p>
      {rows.length === 0 ? <Empty>{t("empty")}</Empty> : (
        <TableWrap>
          <table className={tableClass}>
            <thead><tr><th className={thClass}>{t("pageTitle")}</th><th className={thClass}>{t("status")}</th><th className={thClass}>{t("updated")}</th></tr></thead>
            <tbody>
              {rows.map((p) => (
                <tr key={p.id}>
                  <td className={tdClass}><Link className={linkClass} href={`/admin/pages/${p.id}`}>{locale === "bn" ? p.title_bn : p.title_en}</Link><span className="block text-sm text-muted">/{p.slug}</span></td>
                  <td className={tdClass}><Tag tone={p.status === "published" ? "good" : p.status === "archived" ? "warn" : "neutral"}>{t(`statuses.${p.status}`)}</Tag></td>
                  <td className={tdClass}>{formatDateTime(p.updated_at, locale)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableWrap>
      )}
    </>
  );
}
