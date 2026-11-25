import assert from "node:assert/strict";
import { test } from "node:test";
import { defaultLocale, isLocale } from "@/i18n/locales";
import { isLocaleFreePath, resolveRootLocale } from "@/lib/locale-routing";
import { pickLocalized } from "@/lib/localized";
import { localeAlternates } from "@/lib/seo/alternates";

test("root path defaults to English for first-time visitors", () => {
  assert.equal(defaultLocale, "en");
  assert.equal(resolveRootLocale(undefined), "en");
  assert.equal(resolveRootLocale("fr"), "en");
  assert.equal(resolveRootLocale(""), "en");
});

test("root path honours a saved language", () => {
  assert.equal(resolveRootLocale("en"), "en");
  assert.equal(resolveRootLocale("bn"), "bn");
});

test("isLocale accepts only bn and en", () => {
  assert.ok(isLocale("bn") && isLocale("en"));
  assert.ok(!isLocale("EN") && !isLocale("") && !isLocale(undefined) && !isLocale(null));
});

test("admin and auth callback have no language prefix; storefront paths do", () => {
  assert.ok(isLocaleFreePath("/admin"));
  assert.ok(isLocaleFreePath("/admin/orders"));
  assert.ok(isLocaleFreePath("/auth/callback"));
  assert.ok(!isLocaleFreePath("/bn/auth/sign-in"));
  assert.ok(!isLocaleFreePath("/en/shop"));
  assert.ok(!isLocaleFreePath("/administrator"));
});

test("pickLocalized never falls back to the other language", () => {
  const row = { name_bn: "মধু", name_en: "", note_bn: "  ", summary_en: "Fresh" };
  assert.equal(pickLocalized(row, "name", "bn"), "মধু");
  assert.equal(pickLocalized(row, "name", "en"), null);
  assert.equal(pickLocalized(row, "note", "bn"), null);
  assert.equal(pickLocalized(row, "summary", "bn"), null);
  assert.equal(pickLocalized(row, "summary", "en"), "Fresh");
  assert.equal(pickLocalized(row, "missing", "en"), null);
});

test("hreflang: each language is canonical to itself, x-default is English", () => {
  const en = localeAlternates("https://shoktifoods.com/", "en", "/categories/honey");
  assert.equal(en.canonical, "https://shoktifoods.com/en/categories/honey");
  assert.equal(en.languages.bn, "https://shoktifoods.com/bn/categories/honey");
  assert.equal(en.languages["x-default"], "https://shoktifoods.com/en/categories/honey");
  const home = localeAlternates("https://shoktifoods.com", "bn", "/");
  assert.equal(home.canonical, "https://shoktifoods.com/bn");
});
