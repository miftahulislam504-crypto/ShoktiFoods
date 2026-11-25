import { toLatinDigits } from "@/lib/format";

export const SORT_KEYS = ["featured", "newest", "price_asc", "price_desc"] as const;
export type SortKey = (typeof SORT_KEYS)[number];

export const PAGE_SIZE = 12;
export const MAX_SEARCH_LENGTH = 60;
const MAX_PAGE = 500;

export interface ListingParams {
  sort: SortKey;
  q: string;
  minTaka: number | null;
  maxTaka: number | null;
  inStock: boolean;
  page: number;
}

type Raw = Record<string, string | string[] | undefined>;

const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

/** Removes characters that have a meaning inside a database filter, so a search can never change the query. */
export function sanitizeSearchTerm(input: string): string {
  return toLatinDigits(input)
    .replace(/[,()*%_\\"'`]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, MAX_SEARCH_LENGTH);
}

function parseTaka(value: string | string[] | undefined): number | null {
  const text = toLatinDigits((first(value) ?? "").trim());
  return /^\d{1,7}$/.test(text) ? Number(text) : null;
}

/** Reads the URL query. Anything unknown or invalid falls back to the default, never to an error. */
export function parseListingParams(raw: Raw): ListingParams {
  const sortValue = first(raw.sort);
  const sort = (SORT_KEYS as readonly string[]).includes(sortValue ?? "") ? (sortValue as SortKey) : "featured";
  let minTaka = parseTaka(raw.min);
  let maxTaka = parseTaka(raw.max);
  if (minTaka !== null && maxTaka !== null && minTaka > maxTaka) [minTaka, maxTaka] = [maxTaka, minTaka];
  const pageNumber = Number(first(raw.page));
  const page = Number.isInteger(pageNumber) && pageNumber >= 1 ? Math.min(pageNumber, MAX_PAGE) : 1;
  return {
    sort,
    q: sanitizeSearchTerm(first(raw.q) ?? ""),
    minTaka,
    maxTaka,
    inStock: first(raw.stock) === "1",
    page,
  };
}

/** True when the visitor narrowed or re-ordered the list (page number alone does not count). */
export function hasRefinements(p: ListingParams): boolean {
  return p.sort !== "featured" || p.q !== "" || p.minTaka !== null || p.maxTaka !== null || p.inStock;
}

/** URL query for a listing link. Defaults are left out so clean URLs stay clean. */
export function listingQuery(p: ListingParams, override: Partial<ListingParams> = {}): Record<string, string> {
  const m = { ...p, ...override };
  const query: Record<string, string> = {};
  if (m.q) query.q = m.q;
  if (m.sort !== "featured") query.sort = m.sort;
  if (m.minTaka !== null) query.min = String(m.minTaka);
  if (m.maxTaka !== null) query.max = String(m.maxTaka);
  if (m.inStock) query.stock = "1";
  if (m.page > 1) query.page = String(m.page);
  return query;
}

export function totalPages(total: number): number {
  return Math.max(1, Math.ceil(total / PAGE_SIZE));
}
