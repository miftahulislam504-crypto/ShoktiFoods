import { useTranslations } from "next-intl";
import type { OrderStatus } from "@/features/orders/status";

const tone: Record<OrderStatus, string> = {
  pending: "bg-sage text-heading",
  confirmed: "bg-sage text-heading",
  processing: "bg-sage text-heading",
  shipped: "bg-soft text-primary",
  delivered: "bg-soft text-primary",
  cancelled: "border border-error text-error",
  returned: "border border-error text-error",
};

export function StatusBadge({ status }: { status: OrderStatus }) {
  const t = useTranslations("order.status");
  return <span className={`inline-flex rounded-control px-2.5 py-1 text-sm font-medium ${tone[status]}`}>{t(status)}</span>;
}
