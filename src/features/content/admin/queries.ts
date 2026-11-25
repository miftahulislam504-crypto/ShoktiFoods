import "server-only";
import { createClient } from "@/lib/supabase/server";
import { isPublishStatus, type PublishStatus } from "@/features/catalog/admin/queries";

type Rec = Record<string, unknown>;

export interface AdminPage extends Rec { id: string; slug: string; title_bn: string; title_en: string; status: PublishStatus; updated_at: string }

export async function listAdminPages(): Promise<AdminPage[]> {
  const { data, error } = await (await createClient()).from("pages").select("*").order("slug");
  if (error) throw new Error(`Could not load pages: ${error.message}`);
  return ((data ?? []) as AdminPage[]).filter((p) => isPublishStatus(p.status));
}

export async function getAdminPage(id: string): Promise<AdminPage | null> {
  const { data, error } = await (await createClient()).from("pages").select("*").eq("id", id).maybeSingle();
  if (error) throw new Error(`Could not load page: ${error.message}`);
  const page = data as AdminPage | null;
  return page && isPublishStatus(page.status) ? page : null;
}

export interface AdminBanner extends Rec {
  id: string; placement: string; title_bn: string | null; title_en: string | null; link_url: string | null;
  sort_order: number; status: PublishStatus; starts_at: string | null; ends_at: string | null;
  media: { bucket: string; path: string; alt_en: string; alt_bn: string } | null;
}

const BANNER_SELECT = "*, media:media_assets(bucket, path, alt_en, alt_bn)";

export async function listAdminBanners(): Promise<AdminBanner[]> {
  const { data, error } = await (await createClient()).from("banners").select(BANNER_SELECT).order("placement").order("sort_order");
  if (error) throw new Error(`Could not load banners: ${error.message}`);
  return ((data ?? []) as unknown as AdminBanner[]).filter((b) => isPublishStatus(b.status));
}

export async function getAdminBanner(id: string): Promise<AdminBanner | null> {
  const { data, error } = await (await createClient()).from("banners").select(BANNER_SELECT).eq("id", id).maybeSingle();
  if (error) throw new Error(`Could not load banner: ${error.message}`);
  const banner = data as unknown as AdminBanner | null;
  return banner && isPublishStatus(banner.status) ? banner : null;
}

/** Raw values of a setting (staff can read all of them). */
export async function readAdminSettings(keys: readonly string[]): Promise<Record<string, Record<string, unknown>>> {
  const { data, error } = await (await createClient()).from("site_settings").select("key, value").in("key", [...keys]);
  if (error) throw new Error(`Could not load settings: ${error.message}`);
  return Object.fromEntries(((data ?? []) as { key: string; value: Record<string, unknown> }[]).map((r) => [r.key, r.value ?? {}]));
}

export const REVIEW_STATUSES = ["pending", "approved", "rejected"] as const;
export type ReviewStatus = (typeof REVIEW_STATUSES)[number];

export interface AdminReview {
  id: string; rating: number; body: string; reviewer: string; status: ReviewStatus; createdAt: string;
  product: { nameBn: string; nameEn: string }; orderNo: string | null;
}

export async function listReviews(status: ReviewStatus | null): Promise<AdminReview[]> {
  let query = (await createClient())
    .from("reviews")
    .select("id, rating, body, reviewer_name, status, created_at, product:products(name_bn, name_en), order:orders(order_no)")
    .order("created_at", { ascending: false })
    .limit(100);
  if (status) query = query.eq("status", status);
  const { data, error } = await query;
  if (error) throw new Error(`Could not load reviews: ${error.message}`);
  type Raw = { id: string; rating: number; body: string; reviewer_name: string; status: string; created_at: string; product: { name_bn: string; name_en: string } | null; order: { order_no: string } | null };
  return ((data ?? []) as unknown as Raw[]).flatMap((r) =>
    (REVIEW_STATUSES as readonly string[]).includes(r.status)
      ? [{ id: r.id, rating: r.rating, body: r.body, reviewer: r.reviewer_name, status: r.status as ReviewStatus, createdAt: r.created_at, product: { nameBn: r.product?.name_bn ?? "-", nameEn: r.product?.name_en ?? "-" }, orderNo: r.order?.order_no ?? null }]
      : [],
  );
}
