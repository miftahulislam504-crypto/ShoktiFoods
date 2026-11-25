import assert from "node:assert/strict";
import { test } from "node:test";
import { isSafeHref, parseInline, parseMarkdown } from "@/lib/markdown";
import { readPageSeeds } from "../scripts/lib/page-files";

test("headings, paragraphs and lists become blocks", () => {
  const blocks = parseMarkdown("## One\n\nline a\nline b\n\n- x\n- y\n\n1. first\n2. second\n\n### Sub");
  assert.deepEqual(blocks.map((b) => b.type), ["h2", "p", "ul", "ol", "h3"]);
  const p = blocks[1] as { inline: { text: string }[] };
  assert.equal(p.inline[0].text, "line a line b");
  assert.equal((blocks[2] as { items: unknown[] }).items.length, 2);
});

test("bold and safe links are recognised", () => {
  assert.deepEqual(parseInline("a **b** [c](https://x.test) d"), [
    { type: "text", text: "a " }, { type: "bold", text: "b" },
    { type: "text", text: " " }, { type: "link", text: "c", href: "https://x.test" },
    { type: "text", text: " d" },
  ]);
});

test("unsafe link targets are shown as plain text", () => {
  for (const bad of ["javascript:alert", "//evil.test", "data:text/html,x", "ftp://x"]) {
    assert.equal(isSafeHref(bad), false, bad);
    assert.deepEqual(parseInline(`[click](${bad})`), [{ type: "text", text: "click" }]);
  }
  assert.ok(isSafeHref("/bn/shop") && isSafeHref("mailto:a@b.c") && isSafeHref("tel:+8801"));
});

test("HTML in page text stays text", () => {
  const [block] = parseMarkdown("<img src=x onerror=alert(1)>");
  assert.equal(block.type, "p");
  assert.equal((block as { inline: { text: string }[] }).inline[0].text, "<img src=x onerror=alert(1)>");
});

test("every drafted policy page parses into sections in both languages", () => {
  for (const seed of readPageSeeds("supabase/seed-content/pages")) {
    for (const body of [seed.body_bn, seed.body_en]) {
      const blocks = parseMarkdown(body);
      assert.ok(blocks.some((b) => b.type === "h2"), seed.slug);
      assert.ok(blocks.some((b) => b.type === "p"), seed.slug);
    }
  }
});
