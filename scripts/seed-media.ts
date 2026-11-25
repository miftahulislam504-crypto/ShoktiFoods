import { resolve } from "node:path";
import { scriptClient } from "./lib/admin-client";
import { uploadImage } from "./lib/upload";

// Uploads the supplied logo and category photos to Supabase Storage and links
// them in the database. Source files live in supabase/seed-assets (seed input
// only; the website never reads them). Safe to run again.
const ASSETS = resolve(process.cwd(), "supabase/seed-assets");

async function main() {
  const db = scriptClient();

  const logoId = await uploadImage(db, {
    file: `${ASSETS}/brand/shoktifoods-logo-transparent.png`,
    folder: "brand", name: "logo", altBn: "ShoktiFoods", altEn: "ShoktiFoods",
  });
  const { error: settingError } = await db
    .from("site_settings")
    .upsert({ key: "brand", value: { logo_media_id: logoId }, is_public: true }, { onConflict: "key" });
  if (settingError) throw new Error(`brand setting failed: ${settingError.message}`);
  console.log("logo uploaded and linked");

  const { data: categories, error } = await db.from("categories").select("id, slug, name_bn, name_en");
  if (error) throw new Error(`Could not read categories: ${error.message}`);

  for (const category of categories ?? []) {
    let mediaId: string;
    try {
      mediaId = await uploadImage(db, {
        file: `${ASSETS}/categories/${category.slug}.jpg`,
        folder: "categories", name: category.slug, altBn: category.name_bn, altEn: category.name_en,
      });
    } catch (e) {
      console.warn(`skipped ${category.slug}: ${(e as Error).message}`);
      continue;
    }
    const { error: linkError } = await db.from("categories").update({ image_id: mediaId }).eq("id", category.id);
    if (linkError) throw new Error(`link failed for ${category.slug}: ${linkError.message}`);
    console.log(`category image linked: ${category.slug}`);
  }
}

main().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
