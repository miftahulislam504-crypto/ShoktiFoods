import { AdminForm } from "@/components/admin/AdminForm";
import { BilingualField } from "@/components/admin/Bilingual";
import { PageHeader, Panel } from "@/components/admin/ui";
import { Field } from "@/components/ui/Field";
import { adminT } from "@/features/admin/lang";
import { createPageAction } from "@/features/content/admin/page-actions";

export default async function NewPageScreen() {
  const { t } = await adminT("admin.pages");
  return (
    <>
      <PageHeader title={t("newTitle")} />
      <Panel>
        <AdminForm action={createPageAction} submitLabel={t("create")}>
          <BilingualField name="title" label={t("pageTitle")} required maxLength={120} />
          <div>
            <Field name="slug" label={t("slug")} required maxLength={80} />
            <p className="mt-1 text-sm text-muted">{t("slugHint")}</p>
          </div>
        </AdminForm>
      </Panel>
    </>
  );
}
