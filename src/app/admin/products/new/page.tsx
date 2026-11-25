import { AdminForm } from "@/components/admin/AdminForm";
import { BilingualField } from "@/components/admin/Bilingual";
import { PageHeader, Panel } from "@/components/admin/ui";
import { Field } from "@/components/ui/Field";
import { SelectField } from "@/components/ui/FieldControls";
import { adminT } from "@/features/admin/lang";
import { createProductAction } from "@/features/catalog/admin/product-actions";
import { listCategoryOptions } from "@/features/catalog/admin/queries";

export default async function NewProductPage() {
  const { t, locale } = await adminT("admin.products");
  const categories = await listCategoryOptions();
  return (
    <>
      <PageHeader title={t("newTitle")} />
      <Panel>
        <p className="mb-4 text-sm text-muted">{t("newHint")}</p>
        <AdminForm action={createProductAction} submitLabel={t("create")}>
          <BilingualField name="name" label={t("name")} required maxLength={120} />
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Field name="slug" label={t("slug")} required maxLength={80} />
              <p className="mt-1 text-sm text-muted">{t("slugHint")}</p>
            </div>
            <SelectField name="category_id" label={t("category")} placeholder={t("chooseCategory")} required
              options={categories.map((c) => ({ value: c.id, label: locale === "bn" ? c.nameBn : c.nameEn }))} />
          </div>
        </AdminForm>
      </Panel>
    </>
  );
}
