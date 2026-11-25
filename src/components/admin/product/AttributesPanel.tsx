import { AdminForm } from "@/components/admin/AdminForm";
import { Panel, dangerButton } from "@/components/admin/ui";
import { Field } from "@/components/ui/Field";
import { adminT } from "@/features/admin/lang";
import { addAttributeAction, deleteAttributeAction, updateAttributeAction } from "@/features/catalog/admin/attribute-actions";
import type { AdminProduct } from "@/features/catalog/admin/queries";

type Row = { id?: string; label_bn?: string; label_en?: string; value_bn?: string; value_en?: string };

async function AttributeFields({ row }: { row: Row }) {
  const { t } = await adminT("admin.products");
  const { t: tc } = await adminT("admin");
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <Field name="label_en" label={`${t("attrLabel")} (${tc("lang.en")})`} defaultValue={row.label_en} required maxLength={60} lang="en" />
      <Field name="label_bn" label={`${t("attrLabel")} (${tc("lang.bn")})`} defaultValue={row.label_bn} required maxLength={60} lang="bn" />
      <Field name="value_en" label={`${t("attrValue")} (${tc("lang.en")})`} defaultValue={row.value_en} required maxLength={200} lang="en" />
      <Field name="value_bn" label={`${t("attrValue")} (${tc("lang.bn")})`} defaultValue={row.value_bn} required maxLength={200} lang="bn" />
    </div>
  );
}

/** Specification rows (for example "Net weight"). A row is shown on the store only when it has text in the page language. */
export async function AttributesPanel({ product }: { product: AdminProduct }) {
  const { t } = await adminT("admin.products");
  return (
    <Panel title={t("attributes")}>
      <div className="space-y-4">
        {product.attributes.map((a) => (
          <div key={a.id} className="rounded-control border border-line p-4">
            <AdminForm action={updateAttributeAction} submitLabel={t("saveRow")}>
              <input type="hidden" name="id" value={a.id} />
              <AttributeFields row={a as Row} />
            </AdminForm>
            <form action={deleteAttributeAction} className="mt-2">
              <input type="hidden" name="id" value={a.id} />
              <input type="hidden" name="product_id" value={product.row.id} />
              <button type="submit" className={dangerButton}>{t("deleteRow")}</button>
            </form>
          </div>
        ))}
      </div>
      <details className="mt-4">
        <summary className="min-h-11 cursor-pointer py-2 font-medium text-primary">{t("newAttribute")}</summary>
        <div className="mt-2 rounded-control border border-dashed border-line p-4">
          <AdminForm action={addAttributeAction} submitLabel={t("addRow")}>
            <input type="hidden" name="product_id" value={product.row.id} />
            <AttributeFields row={{}} />
          </AdminForm>
        </div>
      </details>
    </Panel>
  );
}
