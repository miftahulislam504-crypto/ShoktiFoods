import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
import en from "@/messages/en.json";
import bn from "@/messages/bn.json";
import { BRAND_ALTERNATE_NAMES, BRAND_NAME } from "@/lib/brand-name";
import { organizationLd, websiteLd } from "@/lib/seo/json-ld";
import { privatePaths } from "@/lib/seo/robots-rules";

const read = (file: string) => readFileSync(file, "utf8");
const pngSize = (file: string) => {
  const bytes = readFileSync(file);
  return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) };
};

test("the shop name is written the same way in the title, og:site_name, the home heading and the brand constant", () => {
  assert.equal(BRAND_NAME, "Shokti Foods");
  for (const messages of [en, bn]) {
    assert.equal(messages.meta.siteName, BRAND_NAME);
    assert.equal(messages.home.srHeading, BRAND_NAME, "the home title is the name only, no keyword list");
  }
  assert.match(read("src/app/[locale]/(store)/page.tsx"), /title: \{ absolute: title \}/);
});

test("WebSite and Organization data carry the name, the other spelling and the root address of the domain", () => {
  const site = websiteLd({ name: BRAND_NAME, alternateName: BRAND_ALTERNATE_NAMES, url: "https://shoktifoods.com/", searchUrlTemplate: "x", language: "en" });
  assert.equal(site.name, "Shokti Foods");
  assert.deepEqual(site.alternateName, ["ShoktiFoods"]);
  assert.equal(site.url, "https://shoktifoods.com/");
  const org = organizationLd({ name: BRAND_NAME, alternateName: BRAND_ALTERNATE_NAMES, url: "https://shoktifoods.com/", logoUrl: null, telephone: null, address: null, sameAs: [] });
  assert.deepEqual(org.alternateName, ["ShoktiFoods"]);
  assert.equal("alternateName" in websiteLd({ name: "A", url: "u", searchUrlTemplate: "x", language: "en" }), false);
});

test("the home page gives Google the root address (not /en or /bn) in its site data", () => {
  const page = read("src/app/[locale]/(store)/page.tsx");
  assert.match(page, /new URL\("\/", siteUrl\)\.toString\(\)/);
  assert.equal((page.match(/url: rootUrl,/g) ?? []).length, 2);
  assert.equal(/name: "ShoktiFoods"/.test(page), false);
});

test("the site icons follow the Next.js file convention, so every page head links them, with sizes Google accepts", () => {
  // src/app/favicon.ico, icon.png and apple-icon.png become <link rel="icon"> tags by themselves.
  assert.equal(existsSync("public/favicon.ico"), false, "a copy in public/ would clash with src/app/favicon.ico");
  assert.deepEqual(pngSize("src/app/icon.png"), { width: 192, height: 192 });
  assert.equal(pngSize("src/app/icon.png").width % 48, 0, "a multiple of 48 px, as Google asks");
  assert.deepEqual(pngSize("src/app/apple-icon.png"), { width: 180, height: 180 });
  const ico = readFileSync("src/app/favicon.ico");
  assert.deepEqual([...ico.subarray(0, 4)], [0, 0, 1, 0], "a real ICO file");
  assert.ok(ico.readUInt16LE(4) >= 3, "16, 32 and 48 px inside");
  assert.equal(/icons:/.test(read("src/app/[locale]/layout.tsx")), false, "no second, hand-written icon list");
});

test("robots.txt does not block the icons, so Googlebot-Image can fetch them", () => {
  for (const path of ["/favicon.ico", "/icon.png", "/apple-icon.png"]) {
    assert.equal(privatePaths().some((blocked) => path.startsWith(blocked)), false, path);
  }
});
