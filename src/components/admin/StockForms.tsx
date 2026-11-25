import { AdminForm } from "@/components/admin/AdminForm";
import { Field } from "@/components/ui/Field";
import { SelectField } from "@/components/ui/FieldControls";
import { adminT } from "@/features/admin/lang";
import { adjustStockAction, setThresholdAction } from "@/features/catalog/admin/stock-actions";
import { STOCK_REASONS } from "@/features/catalog/admin/schemas";

/** Add or remove stock (with a reason) and set the low-stock warning level for one variant. */
export async function StockForms({ variantId, threshold, available }: { variantId: string; threshold: number; available: number }) {
  const { t } = await adminT("admin.inventory");
  return (
    <div className="mt-3 grid gap-4 lg:grid-cols-[2fr_1fr]">
      <AdminForm action={adjustStockAction} submitLabel={t("applyChange")}>
        <input type="hidden" name="variant_id" value={variantId} />
        <div className="grid gap-3 sm:grid-cols-3">
          <Field name="delta" type="number" step={1} label={t("change")} placeholder="+20 / -2" required />
          <SelectField name="reason" label={t("reasonLabel")} placeholder={t("chooseReason")} required defaultValue="restock"
            options={STOCK_REASONS.map((r) => ({ value: r, label: t(`reason.${r}`) }))} />
          <Field name="note" label={t("note")} maxLength={300} />
        </div>
        <p className="text-sm text-muted">{t("changeHint", { available })}</p>
      </AdminForm>
      <AdminForm action={setThresholdAction} submitLabel={t("saveLevel")}>
        <input type="hidden" name="variant_id" value={variantId} />
        <Field name="threshold" type="number" min={0} label={t("warnAt")} defaultValue={threshold} required />
      </AdminForm>
    </div>
  );
}
