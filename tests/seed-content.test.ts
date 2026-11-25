import assert from "node:assert/strict";
import { test } from "node:test";
import { parseMarkdownPage, readPageSeeds } from "../scripts/lib/page-files";

test("parseMarkdownPage splits title and body", () => {
  const page = parseMarkdownPage("\uFEFF\n# Title here\n\nBody line\n\n- item\n");
  assert.equal(page.title, "Title here");
  assert.equal(page.body, "Body line\n\n- item");
});

test("parseMarkdownPage requires a heading", () => {
  assert.throws(() => parseMarkdownPage("no heading"));
});

test("policy pages exist in both languages with matching structure", () => {
  const seeds = readPageSeeds("supabase/seed-content/pages");
  assert.deepEqual(seeds.map((s) => s.slug).sort(), ["delivery", "privacy", "return-refund", "terms"]);
  for (const seed of seeds) {
    assert.ok(seed.title_bn && seed.title_en && seed.body_bn && seed.body_en, seed.slug);
    const count = (text: string) => (text.match(/^## /gm) ?? []).length;
    assert.equal(count(seed.body_bn), count(seed.body_en), `section count differs: ${seed.slug}`);
  }
});

test("policy texts contain no emoji and state the owner's decisions", () => {
  const seeds = readPageSeeds("supabase/seed-content/pages");
  const all = seeds.map((s) => s.body_bn + s.body_en).join("\n");
  assert.ok(!/\p{Extended_Pictographic}/u.test(all.replaceAll("৳", "")));
  const get = (slug: string) => seeds.find((s) => s.slug === slug)!;
  assert.ok(get("delivery").body_en.includes("৳120") && get("delivery").body_en.includes("৳2,999"));
  assert.ok(get("return-refund").body_en.includes("7 days") && get("return-refund").body_bn.includes("৭ দিনের মধ্যে"));
  assert.ok(!/\b(pure|organic|chemical-free|100%)\b/i.test(all), "unsupported product claim");
});
