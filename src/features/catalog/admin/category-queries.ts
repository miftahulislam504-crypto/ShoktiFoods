import "server-only";
import { createClient } from "@/lib/supabase/server";
import { isPublishStatus, type PublishStatus } from "./queries";

type Rec = Record<string, unknown>;

export interface AdminCategory extends Rec {
  id: string; slug: string; name_bn: string; name_en: string; status: PublishStatus; sort_order: number;
  image: { bucket: string; path: string; alt_en: string } | null;
  products: number;
}

const SELECT = "*, image:media_assets(bucket, path, alt_en), products(count)";

function toCategory(row: Rec): AdminCategory | null {
  if (!isPublishStatus(row.status)) return null;
  const count = (row.products as { count: number }[] | undefined)?.[0]?.count ?? 0;
  return { ...row, products: Number(count) } as AdminCategory;
}

/** Every category in display order, drafts and archived included, with product counts. */
export async function listAdminCategories(): Promise<AdminCategory[]> {
  const { data, error } = await (await createClient()).from("categories").select(SELECT).order("sort_order").order("created_at");
  if (error) throw new Error(`Could not load categories: ${error.message}`);
  return ((data ?? []) as unknown as Rec[]).flatMap((r) => toCategory(r) ?? []);
}

export async function getAdminCategory(id: string): Promise<AdminCategory | null> {
  const { data, error } = await (await createClient()).from("categories").select(SELECT).eq("id", id).maybeSingle();
  if (error) throw new Error(`Could not load category: ${error.message}`);
  return data ? toCategory(data as unknown as Rec) : null;
}
