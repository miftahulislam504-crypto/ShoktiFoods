// Database side of the job. Uses the service-role client: server code only.
import "server-only";
import type { createAdminClient } from "@/lib/supabase/admin";
import { altUpdates, type MediaAlt } from "./alt";
import type { Entity } from "./fields";
import type { ProductExtras } from "./facts";

type Db = ReturnType<typeof createAdminClient>;
type Rec = Record<string, unknown>;

export interface Job {
  id: number;
  entity: Entity;
  entity_id: string;
  tries: number;
}

const TABLE: Record<Entity, string> = { product: "products", category: "categories" };
const PRODUCT_SELECT =
  "*, category:categories(name_bn, name_en), " +
  "variants:product_variants(label_bn, label_en, weight_grams, is_active, sort_order), " +
  "attributes:product_attributes(label_bn, label_en, value_bn, value_en, sort_order)";

const fail = (what: string, error: { message: string }) => new Error(`${what}: ${error.message}`);
const bySort = (a: Rec, b: Rec) => Number(a.sort_order ?? 0) - Number(b.sort_order ?? 0);

export async function claimJobs(db: Db, limit: number): Promise<Job[]> {
  const { data, error } = await db.rpc("claim_ai_seo_jobs", { p_limit: limit });
  if (error) throw fail("Could not take jobs", error);
  return (data ?? []) as Job[];
}

/** The item as it is now, or null when it is gone or no longer published (nothing to do then). */
export async function loadItem(db: Db, job: Job): Promise<{ row: Rec; extras?: ProductExtras } | null> {
  const select = job.entity === "product" ? PRODUCT_SELECT : "*";
  const { data, error } = await db.from(TABLE[job.entity]).select(select).eq("id", job.entity_id).maybeSingle();
  if (error) throw fail("Could not read the item", error);
  const row = data as Rec | null;
  if (!row || row.status !== "published") return null;
  if (job.entity === "category") return { row };
  const { variants, attributes, category, ...own } = row as Rec & { variants: Rec[]; attributes: Rec[]; category: Rec | null };
  return {
    row: own,
    extras: {
      category,
      variants: variants.filter((v) => v.is_active).sort(bySort),
      attributes: [...attributes].sort(bySort),
    },
  };
}

/** Writes only if nobody saved the item since it was read; otherwise the job tries again later. */
export async function saveValues(db: Db, entity: Entity, row: Rec, values: Record<string, string>): Promise<void> {
  if (Object.keys(values).length === 0) return;
  const { data, error } = await db.from(TABLE[entity]).update(values).eq("id", row.id).eq("updated_at", row.updated_at).select("id");
  if (error) throw fail("Could not save", error);
  if (!data || data.length === 0) throw new Error("The item was edited while the AI worked on it");
}

export async function logValues(db: Db, kind: Entity | "media", id: string, values: Record<string, string>, model: string) {
  const rows = Object.entries(values).map(([field, value]) => ({ entity: kind, entity_id: id, field, value, model }));
  if (rows.length === 0) return;
  const { error } = await db.from("ai_seo_log").insert(rows);
  if (error) throw fail("Could not write the log", error);
}

/** Fills blank photo descriptions from the item's name. Never touches a description that has text. */
export async function fillImageAlt(db: Db, entity: Entity, row: Rec, model: string): Promise<void> {
  const names = { bn: (row.name_bn as string) || null, en: (row.name_en as string) || null };
  let images: MediaAlt[] = [];
  if (entity === "product") {
    const { data, error } = await db.from("product_images").select("sort_order, media:media_assets(id, alt_bn, alt_en)").eq("product_id", row.id);
    if (error) throw fail("Could not read the photos", error);
    images = ((data ?? []) as unknown as { sort_order: number; media: MediaAlt | null }[]).sort(bySort).flatMap((i) => (i.media ? [i.media] : []));
  } else if (row.image_id) {
    const { data, error } = await db.from("media_assets").select("id, alt_bn, alt_en").eq("id", row.image_id).maybeSingle();
    if (error) throw fail("Could not read the photo", error);
    if (data) images = [data as MediaAlt];
  }
  const byMedia = new Map<string, Record<string, string>>();
  for (const u of altUpdates(images, names)) byMedia.set(u.id, { ...byMedia.get(u.id), [`alt_${u.lang}`]: u.text });
  for (const [id, values] of byMedia) {
    await logValues(db, "media", id, values, model);
    let query = db.from("media_assets").update(values).eq("id", id);
    for (const column of Object.keys(values)) query = query.eq(column, ""); // still blank
    const { error } = await query;
    if (error) throw fail("Could not save a photo description", error);
  }
}

export async function finishJob(db: Db, job: Job, complete: boolean, message: string | null): Promise<void> {
  const { error } = await db.from("ai_seo_jobs").update({ done_at: complete ? new Date().toISOString() : null, last_error: message }).eq("id", job.id);
  if (error) throw fail("Could not update the job", error);
}

/** Gives a job back untouched (for example the Groq key is wrong): the try is not counted. */
export async function releaseJob(db: Db, job: Job, message: string): Promise<void> {
  await db.from("ai_seo_jobs").update({ claimed_at: null, tries: Math.max(job.tries - 1, 0), last_error: message }).eq("id", job.id);
}
