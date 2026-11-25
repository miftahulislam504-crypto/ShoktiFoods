import "server-only";
import { createClient } from "@/lib/supabase/server";
import { cleanSearch } from "@/features/orders/admin-filters";
import type { Locale } from "@/i18n/locales";

export const INVENTORY_PAGE_SIZE = 25;
export const MOVEMENT_PAGE_SIZE = 50;
const VARIANT_CAP = 500;

export interface InventoryRow {
  variantId: string;
  productId: string;
  product: string;
  label: string;
  sku: string;
  active: boolean;
  quantity: number;
  reserved: number;
  available: number;
  threshold: number;
  low: boolean;
}

type Raw = {
  id: string; sku: string; label_bn: string; label_en: string; is_active: boolean;
  inventory: unknown;
  product: { id: string; name_bn: string; name_en: string; status: string } | null;
};

/**
 * Variants with their stock. Archived products are left out. Low stock means
 * available (quantity minus reserved) at or below the warning level. The list is
 * capped at 500 variants and paged here, which is plenty for this catalog.
 */
export async function listInventory(opts: { q: string; low: boolean; page: number; locale: Locale }): Promise<{ rows: InventoryRow[]; total: number }> {
  const supabase = await createClient();
  const q = cleanSearch(opts.q);
  let query = supabase
    .from("product_variants")
    .select("id, sku, label_bn, label_en, is_active, inventory(quantity, reserved, low_stock_threshold), product:products!inner(id, name_bn, name_en, status)")
    .neq("product.status", "archived");
  if (q) {
    const { data: found } = await supabase.from("products").select("id").or(`name_en.ilike.%${q}%,name_bn.ilike.%${q}%,slug.ilike.%${q}%`).limit(100);
    const ids = ((found ?? []) as { id: string }[]).map((p) => p.id);
    query = query.or(ids.length > 0 ? `sku.ilike.%${q}%,product_id.in.(${ids.join(",")})` : `sku.ilike.%${q}%`);
  }
  const { data, error } = await query.order("sku").limit(VARIANT_CAP);
  if (error) throw new Error(`Could not load stock: ${error.message}`);

  const all = ((data ?? []) as unknown as Raw[]).flatMap((v) => {
    if (!v.product) return [];
    const inv = (Array.isArray(v.inventory) ? v.inventory[0] : v.inventory) as { quantity?: number; reserved?: number; low_stock_threshold?: number } | null;
    const quantity = inv?.quantity ?? 0;
    const reserved = inv?.reserved ?? 0;
    const threshold = inv?.low_stock_threshold ?? 5;
    return [{
      variantId: v.id, productId: v.product.id,
      product: opts.locale === "bn" ? v.product.name_bn : v.product.name_en,
      label: opts.locale === "bn" ? v.label_bn : v.label_en,
      sku: v.sku, active: v.is_active, quantity, reserved, available: quantity - reserved, threshold,
      low: v.is_active && quantity - reserved <= threshold,
    }];
  });
  const shown = opts.low ? all.filter((r) => r.low) : all;
  const from = (opts.page - 1) * INVENTORY_PAGE_SIZE;
  return { rows: shown.slice(from, from + INVENTORY_PAGE_SIZE), total: shown.length };
}

export interface Movement {
  id: number; sku: string; delta: number; after: number; reason: string; note: string | null; at: string; by: string | null;
}

export async function listMovements(page: number): Promise<{ rows: Movement[]; total: number }> {
  const supabase = await createClient();
  const from = (page - 1) * MOVEMENT_PAGE_SIZE;
  const { data, count, error } = await supabase
    .from("inventory_movements")
    .select("id, sku, delta, quantity_after, reason, note, created_at, created_by", { count: "exact" })
    .order("id", { ascending: false })
    .range(from, from + MOVEMENT_PAGE_SIZE - 1);
  if (error) throw new Error(`Could not load stock history: ${error.message}`);
  const raw = (data ?? []) as { id: number; sku: string; delta: number; quantity_after: number; reason: string; note: string | null; created_at: string; created_by: string | null }[];
  const ids = [...new Set(raw.flatMap((m) => (m.created_by ? [m.created_by] : [])))];
  const names = new Map<string, string>();
  if (ids.length > 0) {
    const { data: profiles } = await supabase.from("profiles").select("id, full_name").in("id", ids);
    for (const p of (profiles ?? []) as { id: string; full_name: string | null }[]) names.set(p.id, p.full_name ?? p.id.slice(0, 8));
  }
  return {
    rows: raw.map((m) => ({ id: m.id, sku: m.sku, delta: m.delta, after: m.quantity_after, reason: m.reason, note: m.note, at: m.created_at, by: m.created_by ? (names.get(m.created_by) ?? m.created_by.slice(0, 8)) : null })),
    total: count ?? raw.length,
  };
}
