import "server-only";
import { createClient } from "@/lib/supabase/server";
import { cleanSearch } from "@/features/orders/admin-filters";

type Rec = Record<string, unknown>;
export const PRODUCT_PAGE_SIZE = 25;
export const PUBLISH_STATUSES = ["draft", "published", "archived"] as const;
export type PublishStatus = (typeof PUBLISH_STATUSES)[number];
export const isPublishStatus = (v: unknown): v is PublishStatus => typeof v === "string" && (PUBLISH_STATUSES as readonly string[]).includes(v);

export interface ProductFilters { q: string; status: PublishStatus | null; category: string | null; page: number }

export function parseProductFilters(params: Record<string, string | string[] | undefined>): ProductFilters {
  const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
  const status = first(params.status);
  const page = Number.parseInt(first(params.page), 10);
  return {
    q: cleanSearch(first(params.q)),
    status: isPublishStatus(status) ? status : null,
    category: /^[0-9a-f-]{36}$/i.test(first(params.category)) ? first(params.category) : null,
    page: Number.isFinite(page) && page > 0 && page < 10000 ? page : 1,
  };
}

export interface ProductListRow {
  id: string; slug: string; nameEn: string; nameBn: string; status: PublishStatus; featured: boolean;
  category: string; variants: number; fromMinor: number | null; images: number;
}

export async function listAdminProducts(f: ProductFilters): Promise<{ rows: ProductListRow[]; total: number }> {
  const supabase = await createClient();
  let query = supabase
    .from("products")
    .select("id, slug, name_bn, name_en, status, is_featured, category:categories(name_en), variants:product_variants(price_minor, is_active), images:product_images(id)", { count: "exact" });
  if (f.status) query = query.eq("status", f.status);
  if (f.category) query = query.eq("category_id", f.category);
  if (f.q) query = query.or(`name_en.ilike.%${f.q}%,name_bn.ilike.%${f.q}%,slug.ilike.%${f.q}%`);
  const from = (f.page - 1) * PRODUCT_PAGE_SIZE;
  const { data, count, error } = await query.order("created_at", { ascending: false }).range(from, from + PRODUCT_PAGE_SIZE - 1);
  if (error) throw new Error(`Could not load products: ${error.message}`);

  const rows = ((data ?? []) as unknown as (Rec & { variants: { price_minor: number; is_active: boolean }[]; images: unknown[]; category: { name_en: string } | null })[]).flatMap((p) => {
    if (!isPublishStatus(p.status)) return [];
    const prices = p.variants.filter((v) => v.is_active).map((v) => Number(v.price_minor));
    return [{
      id: String(p.id), slug: String(p.slug), nameEn: String(p.name_en), nameBn: String(p.name_bn), status: p.status,
      featured: p.is_featured === true, category: p.category?.name_en ?? "-", variants: prices.length,
      fromMinor: prices.length > 0 ? Math.min(...prices) : null, images: p.images.length,
    }];
  });
  return { rows, total: count ?? rows.length };
}

export interface CategoryOption { id: string; nameEn: string; nameBn: string }

export async function listCategoryOptions(): Promise<CategoryOption[]> {
  const { data, error } = await (await createClient()).from("categories").select("id, name_en, name_bn").order("sort_order");
  if (error) throw new Error(`Could not load categories: ${error.message}`);
  return ((data ?? []) as { id: string; name_en: string; name_bn: string }[]).map((c) => ({ id: c.id, nameEn: c.name_en, nameBn: c.name_bn }));
}

export interface AdminVariant extends Rec {
  id: string; sku: string; label_bn: string; label_en: string; weight_grams: number | null; price_minor: number;
  compare_at_minor: number | null; is_active: boolean; sort_order: number;
  stock: { quantity: number; reserved: number; threshold: number };
}
export interface AdminImage {
  id: string; sortOrder: number;
  media: { id: string; bucket: string; path: string; width: number | null; height: number | null; alt_bn: string; alt_en: string };
}
export interface AdminProduct {
  row: Rec & { id: string; slug: string; status: PublishStatus; is_featured: boolean; sort_order: number; category_id: string };
  variants: AdminVariant[];
  attributes: (Rec & { id: string; sort_order: number })[];
  images: AdminImage[];
}

const SELECT =
  "*, variants:product_variants(*, inventory(quantity, reserved, low_stock_threshold)), attributes:product_attributes(*), " +
  "images:product_images(id, sort_order, media:media_assets(id, bucket, path, width, height, alt_bn, alt_en))";

/** One product with every variant (also inactive), its stock, attributes and images. Staff can read drafts through RLS. */
export async function getAdminProduct(id: string): Promise<AdminProduct | null> {
  const { data, error } = await (await createClient()).from("products").select(SELECT).eq("id", id).maybeSingle();
  if (error) throw new Error(`Could not load product: ${error.message}`);
  const p = data as unknown as (AdminProduct["row"] & { variants: (Rec & { inventory: unknown })[]; attributes: AdminProduct["attributes"]; images: { id: string; sort_order: number; media: AdminImage["media"] | null }[] }) | null;
  if (!p || !isPublishStatus(p.status)) return null;

  const { variants, attributes, images, ...row } = p;
  return {
    row: row as AdminProduct["row"],
    variants: variants
      .map((v) => {
        const inv = (Array.isArray(v.inventory) ? v.inventory[0] : v.inventory) as { quantity?: number; reserved?: number; low_stock_threshold?: number } | null;
        const { inventory: _inventory, ...rest } = v;
        void _inventory;
        return { ...rest, stock: { quantity: inv?.quantity ?? 0, reserved: inv?.reserved ?? 0, threshold: inv?.low_stock_threshold ?? 5 } } as AdminVariant;
      })
      .sort((a, b) => a.sort_order - b.sort_order),
    attributes: [...attributes].sort((a, b) => a.sort_order - b.sort_order),
    images: images.flatMap((i) => (i.media ? [{ id: i.id, sortOrder: i.sort_order, media: i.media }] : [])).sort((a, b) => a.sortOrder - b.sortOrder),
  };
}
