import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import en from "@/messages/en.json";
import bn from "@/messages/bn.json";

const read = (path: string) => readFileSync(path, "utf8");

test("the offer popup is a third banner placement, allowed by the form, the types and the database", () => {
  assert.match(read("src/features/content/admin/schemas.ts"), /BANNER_PLACEMENTS = \["home_hero", "home_campaign", "home_popup"\]/);
  assert.match(read("src/features/content/banners.ts"), /BannerPlacement = "home_hero" \| "home_campaign" \| "home_popup"/);
  const sql = read("supabase/migrations/20261203100000_banner_popup_placement.sql");
  assert.match(sql, /drop constraint if exists banners_placement_check/);
  assert.match(sql, /check \(placement in \('home_hero', 'home_campaign', 'home_popup'\)\)/);
  assert.match(read("supabase/setup/all-in-one.sql"), /'home_popup'/, "the combined SQL file is rebuilt (npm run sql:bundle)");
});

test("the home page loads the first published popup banner and hands it to the popup", () => {
  const page = read("src/app/[locale]/(store)/page.tsx");
  assert.match(page, /getBanner\("home_popup", locale\)/);
  assert.match(page, /\{popup \? <PromoPopup banner=\{popup\} \/> : null\}/);
});

test("the popup is a named native dialog that opens once per visit, only after its picture loaded", () => {
  const popup = read("src/components/home/PromoPopup.tsx");
  assert.match(popup, /<dialog [^>]*aria-label=\{t\("popupLabel"\)\}/);
  assert.match(popup, /\.showModal\(\)/);
  assert.match(popup, /aria-label=\{t\("popupClose"\)\}/, "the X button has a name");
  assert.match(popup, /onLoad=\{open\}/, "nothing is shown before the picture has arrived");
  assert.match(popup, /sessionStorage\.getItem\(key\)/);
  assert.match(popup, /sessionStorage\.setItem\(key, "1"\)/);
  assert.equal((popup.match(/try \{/g) ?? []).length, 2, "both storage calls are guarded, a blocked browser must not break the page");
  assert.match(popup, /event\.target === dialog\.current/, "a tap on the dark backdrop closes it");
  assert.match(popup, /document\.body\.style\.overflow = pageOverflow\.current/, "page scrolling comes back");
});

test("the popup texts and the admin labels exist in both languages", () => {
  for (const messages of [en, bn]) {
    for (const key of ["popupLabel", "popupClose"]) assert.ok(key in messages.home, key);
    assert.ok("home_popup" in messages.admin.banners.placements);
    assert.ok("popupHint" in messages.admin.banners);
  }
});

test("the popup animation is in the motion layer, which respects reduced motion", () => {
  const css = read("src/styles/motion.css");
  assert.match(css, /prefers-reduced-motion: no-preference\) \{[\s\S]*dialog\[data-popup\]\[open\]/);
  assert.match(css, /@keyframes popup-in/);
});
