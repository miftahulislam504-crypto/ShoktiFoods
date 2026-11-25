import { resolve } from "node:path";
import { scriptClient } from "./lib/admin-client";
import { readPageSeeds } from "./lib/page-files";

// Inserts the policy pages. Without a flag they are saved as "draft" (not public).
// `--publish` makes the seeded slugs public: new pages are inserted as published and
// existing drafts are switched to published. Existing text is never overwritten.
async function main() {
  const publish = process.argv.includes("--publish");
  const db = scriptClient();
  const seeds = readPageSeeds(resolve(process.cwd(), "supabase/seed-content/pages"));
  const slugs = seeds.map((seed) => seed.slug);

  const rows = seeds.map((seed) => ({ ...seed, status: publish ? "published" : "draft" }));
  const { error } = await db.from("pages").upsert(rows, { onConflict: "slug", ignoreDuplicates: true });
  if (error) throw new Error(`pages seed failed: ${error.message}`);

  if (publish) {
    const { error: updateError } = await db.from("pages").update({ status: "published" }).in("slug", slugs).eq("status", "draft");
    if (updateError) throw new Error(`pages publish failed: ${updateError.message}`);
  }
  console.log(`pages ${publish ? "published" : "seeded as draft"} (text kept as is): ${slugs.join(", ")}`);
}

main().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
