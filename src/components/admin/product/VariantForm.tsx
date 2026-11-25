import { AdminForm } from "@/components/admin/AdminForm";
import { CheckField } from "@/components/admin/Bilingual";
import { Field } from "@/components/ui/Field";
import { minorToTaka } from "@/features/admin/form";
import { adminT } from "@/features/admin/lang";
import { addVariantAction, updateVariantAction } from "@/features/catalog/admin/variant-actions";
import type { AdminVariant } from "@/features/catalog/admin/queries";

/** One variant (size or pack): add form when `variant` is missing, edit form otherwise. Prices are typed in taka. */
export async function VariantForm({ productId, variant }: { productId: string; variant?: AdminVariant }) {
  const { t } = await adminT("admin.products");
  const { t: tc } = await adminT("admin");
  return (
    <AdminForm action={variant ? updateVariantAction : addVariantAction} submitLabel={variant ? t("saveVariant") : t("addVariant")}>
      {variant ? <input type="hidden" name="id" value={variant.id} /> : <input type="hidden" name="product_id" value={productId} />}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Field name="sku" label={t("sku")} defaultValue={variant?.sku} required maxLength={40} />
        <Field name="label_en" label={`${t("variantLabel")} (${tc("lang.en")})`} defaultValue={variant?.label_en} required maxLength={60} lang="en" />
        <Field name="label_bn" label={`${t("variantLabel")} (${tc("lang.bn")})`} defaultValue={variant?.label_bn} required maxLength={60} lang="bn" />
        <Field name="weight_grams" type="number" min={1} label={t("weight")} defaultValue={variant?.weight_grams ?? ""} />
        <Field name="price" inputMode="decimal" label={t("price")} defaultValue={minorToTaka(variant?.price_minor)} required />
        <Field name="compare_at" inputMode="decimal" label={t("compareAt")} defaultValue={minorToTaka(variant?.compare_at_minor)} />
        <Field name="sort_order" type="number" label={t("sortOrder")} defaultValue={variant?.sort_order ?? 0} required />
        <div className="flex items-end"><CheckField name="is_active" label={t("active")} checked={variant ? variant.is_active : true} /></div>
      </div>
      {variant ? (
        <p className="text-sm text-muted">
          {t("stockLine", { quantity: variant.stock.quantity, reserved: variant.stock.reserved, available: variant.stock.quantity - variant.stock.reserved })}{" "}
          <a className="text-primary underline-offset-2 hover:underline" href={`/admin/inventory?q=${encodeURIComponent(variant.sku)}`}>{t("adjustStock")}</a>
        </p>
      ) : null}
    </AdminForm>
  );
}
