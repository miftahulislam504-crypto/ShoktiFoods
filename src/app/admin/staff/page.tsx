import { AdminForm } from "@/components/admin/AdminForm";
import { Notice, PageHeader, Panel, TableWrap, dangerButton, smallButton, tableClass, tdClass, thClass } from "@/components/admin/ui";
import { Field } from "@/components/ui/Field";
import { SelectField } from "@/components/ui/FieldControls";
import { adminT } from "@/features/admin/lang";
import { addStaffAction, changeStaffRoleAction, removeStaffAction } from "@/features/admin/staff-actions";
import { listStaff } from "@/features/admin/staff-queries";
import { requireOwner } from "@/lib/auth/session";
import { formatDateTime } from "@/lib/format";

export default async function AdminStaffPage({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  const { user } = await requireOwner();
  const sp = await searchParams;
  const { t, locale } = await adminT("admin.staff");
  const staff = await listStaff();
  const roles = [{ value: "owner", label: t("roles.owner") }, { value: "manager", label: t("roles.manager") }];

  return (
    <>
      <PageHeader title={t("title")} />
      <Notice saved={sp.saved} error={sp.error} />
      <p className="mb-3 text-sm text-muted">{t("hint")}</p>
      <TableWrap>
        <table className={tableClass}>
          <thead><tr><th className={thClass}>{t("person")}</th><th className={thClass}>{t("role")}</th><th className={thClass}>{t("actions")}</th></tr></thead>
          <tbody>
            {staff.map((m) => (
              <tr key={m.userId}>
                <td className={tdClass}>{m.name ?? m.email ?? m.userId.slice(0, 8)}<span className="block text-sm text-muted">{m.email} &middot; {formatDateTime(m.since, locale)}{m.userId === user.id ? ` · ${t("you")}` : ""}</span></td>
                <td className={tdClass}>
                  <form action={changeStaffRoleAction} className="flex items-center gap-2">
                    <input type="hidden" name="user_id" value={m.userId} />
                    <select name="role" defaultValue={m.role} aria-label={t("role")} className="min-h-9 rounded-control border border-field bg-white px-2 text-sm">
                      {roles.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
                    </select>
                    <button type="submit" className={smallButton}>{t("save")}</button>
                  </form>
                </td>
                <td className={tdClass}>
                  <details>
                    <summary className={`${dangerButton} cursor-pointer list-none`}>{t("remove")}</summary>
                    <form action={removeStaffAction} className="mt-2 max-w-xs space-y-2 rounded-control border border-error p-3">
                      <input type="hidden" name="user_id" value={m.userId} />
                      <p className="text-sm">{t("removeHint")}</p>
                      <button type="submit" className={dangerButton}>{t("confirmRemove")}</button>
                    </form>
                  </details>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </TableWrap>
      <Panel title={t("add")} className="mt-6">
        <p className="mb-4 text-sm text-muted">{t("addHint")}</p>
        <AdminForm action={addStaffAction} submitLabel={t("addButton")}>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field name="email" type="email" label={t("email")} required maxLength={120} />
            <SelectField name="role" label={t("role")} placeholder={t("chooseRole")} required defaultValue="manager" options={roles} />
          </div>
        </AdminForm>
      </Panel>
    </>
  );
}
