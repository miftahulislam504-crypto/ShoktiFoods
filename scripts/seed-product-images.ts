import { readdirSync } from "node:fs";
import { resolve } from "node:path";
import { scriptClient } from "./lib/admin-client";
import { uploadImage } from "./lib/upload";

// Uploads the demo product pictures (supabase/seed-assets/products, one file per
// product, named after the product slug) to Supabase Storage and links each one to its
// product. Run it after supabase/dev/demo-products.sql. It replaces the category photo
// that demo-products.sql borrowed, and leaves any photo you added yourself alone.
// Safe to run again.
const DIR = resolve(process.cwd(), "supabase/seed-assets/products");

async function main() {
  const db = scriptClient();
  const files = readdirSync(DIR).filter((name) => name.endsWith(".jpg"));
  let done = 0;

  for (const file of files) {
    const slug = file.replace(/\.jpg$/, "");
    const { data: product, error } = await db
      .from("products")
      .select("id, name_bn, name_en, category:categories(image_id)")
      .eq("slug", slug)
      .maybeSingle();
    if (error) throw new Error(`Could not read product ${slug}: ${error.message}`);
    if (!product) {
      console.warn(`skipped ${slug}: no such product (run supabase/dev/demo-products.sql first)`);
      continue;
    }

    const mediaId = await uploadImage(db, {
      file: `${DIR}/${file}`, folder: "products", name: slug, altBn: product.name_bn, altEn: product.name_en,
    });

    const { error: linkError } = await db
      .from("product_images")
      .upsert({ product_id: product.id, media_id: mediaId, sort_order: 0 }, { onConflict: "product_id,media_id" });
    if (linkError) throw new Error(`Could not link the picture of ${slug}: ${linkError.message}`);

    // Remove the borrowed category photo and any older demo picture of this product.
    const category = Array.isArray(product.category) ? product.category[0] : product.category;
    const { data: links, error: listError } = await db
      .from("product_images")
      .select("media_id, media:media_assets(path)")
      .eq("product_id", product.id);
    if (listError) throw new Error(`Could not list pictures of ${slug}: ${listError.message}`);
    for (const link of links ?? []) {
      const media = Array.isArray(link.media) ? link.media[0] : link.media;
      const isOld = link.media_id === category?.image_id || String(media?.path ?? "").startsWith(`products/${slug}.`);
      if (link.media_id === mediaId || !isOld) continue;
      const { error: deleteError } = await db
        .from("product_images").delete().eq("product_id", product.id).eq("media_id", link.media_id);
      if (deleteError) throw new Error(`Could not replace the old picture of ${slug}: ${deleteError.message}`);
    }

    done += 1;
    console.log(`picture linked: ${slug}`);
  }
  console.log(`${done} of ${files.length} product pictures linked.`);
}

main().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
