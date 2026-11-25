import { AdminForm } from "@/components/admin/AdminForm";
import { BilingualField } from "@/components/admin/Bilingual";
import { PageHeader, Panel } from "@/components/admin/ui";
import { Field } from "@/components/ui/Field";
import { adminT } from "@/features/admin/lang";
import { createCategoryAction } from "@/features/catalog/admin/category-actions";

export default async function NewCategoryPage() {
  const { t } = await adminT("admin.categories");
  return (
    <>
      <PageHeader title={t("newTitle")} />
      <Panel>
        <AdminForm action={createCategoryAction} submitLabel={t("create")}>
          <BilingualField name="name" label={t("name")} required maxLength={80} />
          <div>
            <Field name="slug" label={t("slug")} required maxLength={80} />
            <p className="mt-1 text-sm text-muted">{t("slugHint")}</p>
          </div>
        </AdminForm>
      </Panel>
    </>
  );
}
