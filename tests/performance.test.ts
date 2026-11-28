import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";

const read = (path: string) => readFileSync(path, "utf8");

test("store, product and category pages have a loading shell, so navigation answers at once", () => {
  for (const dir of ["", "products/[slug]/", "categories/[slug]/", "shop/", "search/"]) {
    assert.ok(existsSync(`src/app/[locale]/(store)/${dir}loading.tsx`), dir || "store root");
  }
});

test("product cards prefetch on intent only, and their pictures fade in", () => {
  const card = read("src/components/product/ProductCard.tsx");
  assert.match(card, /<IntentLink/);
  assert.match(card, /<FadeImage/);
  assert.match(read("src/components/ui/IntentLink.tsx"), /prefetch=\{interested \? null : false\}/);
});

test("priority images are never hidden by the fade, so the largest paint is not delayed", () => {
  assert.match(read("src/components/ui/FadeImage.tsx"), /!priority && !img\.complete/);
});

test("the image rules (alt, sizes) also cover FadeImage", () => {
  assert.match(read("scripts/checks/web-quality.mjs"), /<\(\?:Fade\)\?Image/);
});

test("Lighthouse budgets exist and the script is wired", () => {
  const config = JSON.parse(read("lighthouserc.json")).ci;
  assert.equal(config.assert.assertions["cumulative-layout-shift"][0], "error");
  assert.ok(config.assert.assertions["largest-contentful-paint"]);
  assert.match(JSON.parse(read("package.json")).scripts.lighthouse, /lhci\/cli@/);
});
