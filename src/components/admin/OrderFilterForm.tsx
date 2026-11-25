import Link from "next/link";
import { Field } from "@/components/ui/Field";
import { SelectField } from "@/components/ui/FieldControls";
import { adminT } from "@/features/admin/lang";
import type { OrderFilters } from "@/features/orders/admin-filters";
import { ORDER_STATUSES, PAYMENT_METHODS, PAYMENT_STATUSES } from "@/features/orders/status";
import { smallButton } from "./ui";

/** Search and filters for the order list. A plain GET form: the URL holds the state. */
export async function OrderFilterForm({ filters }: { filters: OrderFilters }) {
  const { t } = await adminT("admin.orders");
  const { t: tOrder } = await adminT("order");
  const all = t("all");
  return (
    <form method="get" className="mb-5 grid gap-3 rounded-card border border-line p-4 sm:grid-cols-2 lg:grid-cols-4">
      <Field name="q" label={t("search")} defaultValue={filters.q} placeholder={t("searchHint")} maxLength={40} />
      <SelectField name="status" label={t("status")} placeholder={all} defaultValue={filters.status ?? ""}
        options={ORDER_STATUSES.map((s) => ({ value: s, label: tOrder(`status.${s}`) }))} />
      <SelectField name="payment" label={t("paymentStatus")} placeholder={all} defaultValue={filters.payment ?? ""}
        options={PAYMENT_STATUSES.map((s) => ({ value: s, label: tOrder(`paymentStatus.${s}`) }))} />
      <SelectField name="method" label={t("method")} placeholder={all} defaultValue={filters.method ?? ""}
        options={PAYMENT_METHODS.map((m) => ({ value: m, label: tOrder(`method.${m}`) }))} />
      <Field name="from" type="date" label={t("from")} defaultValue={filters.from ?? ""} />
      <Field name="to" type="date" label={t("to")} defaultValue={filters.to ?? ""} />
      <div className="flex items-end gap-2 sm:col-span-2">
        <button type="submit" className={`${smallButton} min-h-11 px-5`}>{t("apply")}</button>
        <Link href="/admin/orders" className={`${smallButton} min-h-11 px-5`}>{t("reset")}</Link>
      </div>
    </form>
  );
}
