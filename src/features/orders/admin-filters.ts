import { toLatinDigits } from "@/lib/format";
import { isOrderStatus, isPaymentMethod, isPaymentStatus, type OrderStatus, type PaymentMethod, type PaymentStatus } from "./status";

export const ORDER_PAGE_SIZE = 25;
export const EXPORT_LIMIT = 5000;

export interface OrderFilters {
  q: string;
  status: OrderStatus | null;
  payment: PaymentStatus | null;
  method: PaymentMethod | null;
  from: string | null;
  to: string | null;
  page: number;
}

type Params = Record<string, string | string[] | undefined>;
const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value) ?? "";

/**
 * Search text goes into a PostgREST filter string, so characters with a
 * meaning there (commas, parentheses, wildcards, quotes) are removed.
 */
export function cleanSearch(raw: string): string {
  return toLatinDigits(raw).replace(/[,()%*\\"'`:;<>]/g, " ").replace(/\s+/g, " ").trim().slice(0, 40);
}

/** A calendar date (YYYY-MM-DD) that really exists, or null. */
export function parseDate(raw: string): string | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(raw)) return null;
  const date = new Date(`${raw}T00:00:00Z`);
  return Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== raw ? null : raw;
}

export function parseOrderFilters(params: Params): OrderFilters {
  const status = first(params.status);
  const payment = first(params.payment);
  const method = first(params.method);
  const page = Number.parseInt(first(params.page), 10);
  return {
    q: cleanSearch(first(params.q)),
    status: isOrderStatus(status) ? status : null,
    payment: isPaymentStatus(payment) ? payment : null,
    method: isPaymentMethod(method) ? method : null,
    from: parseDate(first(params.from)),
    to: parseDate(first(params.to)),
    page: Number.isFinite(page) && page > 0 && page < 10000 ? page : 1,
  };
}

/** Start of a calendar day in Bangladesh time (UTC+6, no daylight saving), as an ISO timestamp. */
export const dhakaDayStart = (date: string): string => `${date}T00:00:00+06:00`;

export function dayAfter(date: string): string {
  const next = new Date(`${date}T00:00:00Z`);
  next.setUTCDate(next.getUTCDate() + 1);
  return next.toISOString().slice(0, 10);
}

/** Query string for links that keep the current filters (export, pagination). Empty values are left out. */
export function filterQuery(filters: OrderFilters, extra: Record<string, string> = {}): string {
  const params = new URLSearchParams();
  const entries: [string, string | null][] = [
    ["q", filters.q], ["status", filters.status], ["payment", filters.payment],
    ["method", filters.method], ["from", filters.from], ["to", filters.to],
  ];
  for (const [key, value] of entries) if (value) params.set(key, value);
  for (const [key, value] of Object.entries(extra)) params.set(key, value);
  return params.toString();
}
