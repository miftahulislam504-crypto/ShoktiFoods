// CSV for the order export. Excel opens it as UTF-8 because of the BOM.
export type Cell = string | number | null;

/**
 * One CSV cell. Text that starts with = + - @ (or a tab or return) would be run
 * as a formula by spreadsheet programs, so it gets a leading apostrophe.
 */
export function csvCell(value: Cell): string {
  let text = value === null ? "" : String(value);
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

export function toCsv(rows: Cell[][]): string {
  return `\uFEFF${rows.map((row) => row.map(csvCell).join(",")).join("\r\n")}\r\n`;
}

export interface ExportOrder {
  orderNo: string;
  createdAt: string;
  status: string;
  paymentMethod: string;
  paymentStatus: string;
  transactionId: string | null;
  name: string;
  phone: string;
  district: string;
  area: string | null;
  address: string;
  items: string;
  subtotalMinor: number;
  discountMinor: number;
  deliveryMinor: number;
  totalMinor: number;
}

export const ORDER_CSV_HEADER = [
  "Order", "Date (Dhaka)", "Status", "Payment method", "Payment status", "Transaction ID", "Customer", "Phone",
  "District", "Area", "Address", "Items", "Subtotal", "Discount", "Delivery", "Total",
];

/** Poisha to a plain taka figure for spreadsheets ("125050" -> "1250.50"). */
export const takaPlain = (minor: number): string => (minor / 100).toFixed(2);

export function orderCsvRow(o: ExportOrder, dhakaTime: (iso: string) => string): Cell[] {
  return [
    o.orderNo, dhakaTime(o.createdAt), o.status, o.paymentMethod, o.paymentStatus, o.transactionId, o.name, o.phone,
    o.district, o.area, o.address, o.items, takaPlain(o.subtotalMinor), takaPlain(o.discountMinor), takaPlain(o.deliveryMinor), takaPlain(o.totalMinor),
  ];
}
