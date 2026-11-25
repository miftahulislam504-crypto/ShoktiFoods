import { formatTaka } from "@/lib/format";

// The e-mail sent to the owner for every new order. Plain text only: customer
// text (address, note) is never placed in HTML, and the subject holds only the
// validated order number and the total.
export interface EmailOrder {
  orderNo: string;
  createdAt: string;
  customerName: string;
  phone: string;
  email: string | null;
  place: string;
  note: string | null;
  items: { name: string; label: string; sku: string; quantity: number; lineTotalMinor: number }[];
  subtotalMinor: number;
  discountMinor: number;
  deliveryMinor: number;
  totalMinor: number;
  method: string;
  paymentStatus: string;
  transactionId: string | null;
  walletNumber: string | null;
}

const METHOD: Record<string, string> = { cod: "Cash on delivery", bkash: "bKash", nagad: "Nagad" };
const oneLine = (value: string) => value.replace(/[\r\n]+/g, " ").trim();

export function buildOrderEmail(o: EmailOrder, adminUrl: string): { subject: string; text: string } {
  const lines = [
    `New order ${o.orderNo}`,
    "",
    `Customer: ${oneLine(o.customerName)}`,
    `Phone: ${o.phone}`,
    ...(o.email ? [`Email: ${oneLine(o.email)}`] : []),
    `Deliver to: ${oneLine(o.place)}`,
    ...(o.note ? [`Note: ${oneLine(o.note)}`] : []),
    "",
    "Items:",
    ...o.items.map((i) => `- ${oneLine(i.name)} (${oneLine(i.label)}, ${i.sku}) x ${i.quantity}: ${formatTaka(i.lineTotalMinor, "en")}`),
    "",
    `Subtotal: ${formatTaka(o.subtotalMinor, "en")}`,
    ...(o.discountMinor > 0 ? [`Discount: -${formatTaka(o.discountMinor, "en")}`] : []),
    `Delivery: ${formatTaka(o.deliveryMinor, "en")}`,
    `Total: ${formatTaka(o.totalMinor, "en")}`,
    "",
    `Payment: ${METHOD[o.method] ?? o.method} (${o.paymentStatus.replace(/_/g, " ")})`,
    ...(o.transactionId ? [`Transaction ID: ${o.transactionId}`, ...(o.walletNumber ? [`Paid to: ${o.walletNumber}`] : [])] : []),
    "",
    `Open in admin: ${adminUrl}`,
  ];
  return { subject: `New order ${o.orderNo} - ${formatTaka(o.totalMinor, "en")}`, text: lines.join("\n") };
}
