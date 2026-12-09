// Pure helpers for the dashboard chart and the top-products list. Days follow Bangladesh time, like the database figures,
// and cancelled or returned orders do not count as sales (the same rule as public.admin_dashboard_stats).
export interface SalesRow {
  status: string;
  totalMinor: number;
  createdAt: string;
}

export interface DayTotal {
  day: string; // YYYY-MM-DD
  totalMinor: number;
  orders: number;
}

export interface ItemRow {
  nameEn: string;
  nameBn: string;
  quantity: number;
  lineTotalMinor: number;
}

export interface TopProduct {
  nameEn: string;
  nameBn: string;
  quantity: number;
  totalMinor: number;
}

const dhaka = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka", year: "numeric", month: "2-digit", day: "2-digit" });

/** The Bangladesh calendar day (YYYY-MM-DD) of a moment. */
export const dhakaDay = (value: string | Date): string => dhaka.format(typeof value === "string" ? new Date(value) : value);

export const countsAsSale = (status: string): boolean => status !== "cancelled" && status !== "returned";

function addDays(day: string, delta: number): string {
  const date = new Date(`${day}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + delta);
  return date.toISOString().slice(0, 10);
}

/** One entry per day, oldest first, ending on `today`. Days without sales are kept as zero so the chart has no gaps. */
export function dailySales(rows: SalesRow[], today: string, days = 14): DayTotal[] {
  const out: DayTotal[] = Array.from({ length: days }, (_, i) => ({ day: addDays(today, i - (days - 1)), totalMinor: 0, orders: 0 }));
  const index = new Map(out.map((entry, i) => [entry.day, i]));
  for (const row of rows) {
    if (!countsAsSale(row.status)) continue;
    const i = index.get(dhakaDay(row.createdAt));
    if (i === undefined) continue;
    out[i].totalMinor += row.totalMinor;
    out[i].orders += 1;
  }
  return out;
}

/** Best sellers by money taken, grouped by product name (all variants of a product together). */
export function topProducts(rows: ItemRow[], limit = 5): TopProduct[] {
  const byName = new Map<string, TopProduct>();
  for (const row of rows) {
    const current = byName.get(row.nameEn) ?? { nameEn: row.nameEn, nameBn: row.nameBn, quantity: 0, totalMinor: 0 };
    current.quantity += row.quantity;
    current.totalMinor += row.lineTotalMinor;
    byName.set(row.nameEn, current);
  }
  return [...byName.values()].sort((a, b) => b.totalMinor - a.totalMinor || b.quantity - a.quantity).slice(0, limit);
}

/** Rounds the tallest bar up to 1, 2, 5 or 10 times a power of ten, so the grid lines carry round numbers. */
export function niceCeil(value: number): number {
  if (!(value > 0)) return 100_000; // an empty chart still gets a scale (1,000 taka, in poisha)
  const power = 10 ** Math.floor(Math.log10(value));
  const n = value / power;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * power;
}
