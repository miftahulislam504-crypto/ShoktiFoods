import assert from "node:assert/strict";
import { existsSync, readFileSync, statSync } from "node:fs";
import { test } from "node:test";
import { BRAND_LOGO } from "@/lib/brand-logo";
import en from "@/messages/en.json";
import bn from "@/messages/bn.json";

const read = (path: string) => readFileSync(path, "utf8");

test("the logo is a small file in public/brand, and the sizes in code match the file", () => {
  const file = `public${BRAND_LOGO.src}`;
  assert.ok(existsSync(file), file);
  assert.ok(statSync(file).size < 100_000, "the logo should stay under 100 KB");
  const data = readFileSync(file);
  assert.equal(data.subarray(8, 12).toString(), "WEBP");
  const width = data.readUInt16LE(26) & 0x3fff;
  const height = data.readUInt16LE(28) & 0x3fff;
  assert.deepEqual([width, height], [BRAND_LOGO.width, BRAND_LOGO.height]);
});

test("the header and footer use the hardcoded logo, not the database", () => {
  for (const file of ["src/components/layout/TopBar.tsx", "src/components/layout/Footer.tsx", "src/app/[locale]/(store)/layout.tsx", "src/app/[locale]/(store)/page.tsx"]) {
    assert.doesNotMatch(read(file), /getBrandLogo/, file);
  }
  assert.ok(!existsSync("src/features/content/brand.ts"));
  assert.match(read("src/components/layout/BrandLogo.tsx"), /BRAND_LOGO/);
  assert.ok(!existsSync("supabase/seed-assets/brand/shoktifoods-logo-transparent.png"), "the old 1 MB logo is gone");
  assert.ok(statSync("supabase/seed-assets/brand/shoktifoods-logo.png").size < 300_000);
});

test("the footer is drawn on the home page only, with Quick links and Get in touch and nothing else", () => {
  assert.match(read("src/app/[locale]/(store)/layout.tsx"), /<HomeOnly><Footer /);
  assert.match(read("src/components/layout/HomeOnly.tsx"), /usePathname\(\) === "\/"/);
  const footer = read("src/components/layout/Footer.tsx");
  assert.doesNotMatch(footer, /footer-categories|footer-care|t\("support"\)|t\("categories"\)/);
  assert.match(footer, /footer-quick/);
  assert.match(footer, /<FooterContact/);
  assert.match(footer, /bg-page/);
  assert.match(read("src/components/layout/FooterContact.tsx"), /<section aria-labelledby="footer-contact">/);
});

test("the page is white and the warm off-white colour belongs to the footer", () => {
  assert.match(read("src/app/[locale]/layout.tsx"), /<body className="bg-white /);
  assert.match(read("src/components/layout/Footer.tsx"), /<footer className="[^"]*bg-page/);
});

test("the announcement strip is for large screens only", () => {
  assert.match(read("src/components/layout/AnnouncementBar.tsx"), /className="hidden [^"]*lg:block"/);
});

test("home banners slide on their own every 5 seconds and show all published banners", () => {
  const slider = read("src/components/home/BannerSlider.tsx");
  assert.match(slider, /const SLIDE_MS = 5000;/);
  assert.match(slider, /prefers-reduced-motion/);
  assert.match(read("src/app/[locale]/(store)/page.tsx"), /getBanners\("home_hero"/);
  assert.match(read("src/features/content/banners.ts"), /export async function getBanners/);
  assert.doesNotMatch(read("src/features/content/banners.ts"), /maybeSingle/);
});

test("the home page lists all products, not only the featured ones", () => {
  const page = read("src/app/[locale]/(store)/page.tsx");
  assert.doesNotMatch(page, /featuredOnly/);
  assert.match(page, /<AllProducts /);
});

test("categories are square tiles with the name below, in a row that scrolls sideways", () => {
  const scroller = read("src/components/home/CategoryScroller.tsx");
  assert.match(scroller, /overflow-x-auto/);
  assert.match(scroller, /aspect-square/);
  assert.match(read("src/app/[locale]/(store)/page.tsx"), /<CategoryScroller /);
});

test("the phone menu opens the category list under Categories", () => {
  const menu = read("src/components/layout/MobileMenu.tsx");
  assert.match(menu, /aria-expanded=\{open\}/);
  assert.match(menu, /\/categories\/\$\{c\.slug\}/);
  assert.match(read("src/components/layout/TopBar.tsx"), /<MobileMenu items=\{items\} categories=\{categories\} \/>/);
});

test("language and track order moved from the phone header to the Account screen", () => {
  const bar = read("src/components/layout/TopBar.tsx");
  assert.match(bar, /<div className="hidden lg:block"><LanguageSwitcher \/><\/div>/);
  const account = read("src/app/[locale]/(store)/account/page.tsx");
  for (const part of ["<LanguageChoice", "/track-order", "/wishlist", "/account/orders", "signOutAction"]) assert.ok(account.includes(part), part);
});

test("the admin top bar is gone and its items are on the Settings page", () => {
  const layout = read("src/app/admin/layout.tsx");
  assert.doesNotMatch(layout, /LanguageToggle|signOutAction|<header/);
  const panel = read("src/components/admin/AdminAccountPanel.tsx");
  for (const part of ["<LanguageToggle", "signOutAction", 't("title")', 't("role")']) assert.ok(panel.includes(part), part);
  assert.match(read("src/app/admin/settings/page.tsx"), /<AdminAccountPanel role=\{role\} \/>/);
});

test("every new message exists in both languages", () => {
  for (const messages of [en, bn]) {
    for (const key of ["allProductsTitle", "bannerOf", "bannerGo", "bannerRegion"]) assert.ok(key in messages.home, key);
    assert.ok("allCategories" in messages.nav);
    for (const key of ["title", "signedInAs", "myActivity", "settings", "language", "help", "signOut"]) assert.ok(key in messages.account, key);
    assert.ok("adminAccount" in messages.admin.settings);
  }
});
