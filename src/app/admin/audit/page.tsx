import { AdminPager } from "@/components/admin/AdminPager";
import { Empty, PageHeader, smallButton, TableWrap, tableClass, tdClass, thClass } from "@/components/admin/ui";
import { SelectField } from "@/components/ui/FieldControls";
import { adminT } from "@/features/admin/lang";
import { AUDIT_ENTITIES, isAuditEntity, summarizeAudit } from "@/features/admin/audit-format";
import { AUDIT_PAGE_SIZE, listAudit } from "@/features/admin/audit-queries";
import { requireOwner } from "@/lib/auth/session";
import { formatDateTime } from "@/lib/format";

export default async function AdminAuditPage({ searchParams }: { searchParams: Promise<{ entity?: string; page?: string }> }) {
  await requireOwner();
  const sp = await searchParams;
  const { t, locale } = await adminT("admin.audit");
  const entity = isAuditEntity(sp.entity) ? sp.entity : null;
  const page = Math.max(1, Number.parseInt(sp.page ?? "1", 10) || 1);
  const { rows, total } = await listAudit(entity, page);

  return (
    <>
      <PageHeader title={t("title")} />
      <p className="mb-3 text-sm text-muted">{t("hint")}</p>
      <form method="get" className="mb-5 flex flex-wrap items-end gap-3 rounded-card border border-line p-4">
        <div className="min-w-[220px]">
          <SelectField name="entity" label={t("entity")} placeholder={t("all")} defaultValue={entity ?? ""} options={AUDIT_ENTITIES.map((e) => ({ value: e, label: t(`entities.${e}`) }))} />
        </div>
        <button type="submit" className={`${smallButton} min-h-11 px-5`}>{t("apply")}</button>
      </form>
      {rows.length === 0 ? <Empty>{t("empty")}</Empty> : (
        <TableWrap>
          <table className={tableClass}>
            <thead><tr><th className={thClass}>{t("when")}</th><th className={thClass}>{t("who")}</th><th className={thClass}>{t("what")}</th><th className={thClass}>{t("details")}</th></tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td className={tdClass}>{formatDateTime(r.at, locale)}</td>
                  <td className={tdClass}>{r.actor ?? t("system")}</td>
                  <td className={tdClass}>{t(`actions.${r.action}`)} &middot; {isAuditEntity(r.entity) ? t(`entities.${r.entity}`) : r.entity}<span className="block break-all text-sm text-muted">{r.entityId}</span></td>
                  <td className={`${tdClass} text-sm`}>{summarizeAudit(r.details).map((line) => <span key={line} className="block break-words">{line}</span>)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableWrap>
      )}
      <AdminPager page={page} total={total} pageSize={AUDIT_PAGE_SIZE} basePath="/admin/audit" query={entity ? `entity=${entity}` : ""} />
    </>
  );
}
