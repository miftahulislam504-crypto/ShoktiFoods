import assert from "node:assert/strict";
import { test } from "node:test";
import { formatPhone, toE164, whatsappUrl } from "@/lib/contact";
import { formatNumber, formatTaka, toLatinDigits, toLocaleDigits } from "@/lib/format";

test("prices use Bengali numerals on /bn and Latin numerals on /en", () => {
  assert.equal(formatTaka(12000, "bn"), "৳১২০");
  assert.equal(formatTaka(12000, "en"), "৳120");
  assert.equal(formatTaka(299900, "bn"), "৳২,৯৯৯");
  assert.equal(formatTaka(299900, "en"), "৳2,999");
});

test("fractions of a taka are shown only when present", () => {
  assert.equal(formatTaka(12050, "en"), "৳120.5");
  assert.equal(formatTaka(12005, "en"), "৳120.05");
  assert.equal(formatTaka(0, "en"), "৳0");
});

test("formatNumber follows the language", () => {
  assert.equal(formatNumber(1234, "bn"), "১,২৩৪");
  assert.equal(formatNumber(1234, "en"), "1,234");
});

test("digit conversion works both ways and leaves other text alone", () => {
  assert.equal(toLocaleDigits("01632-352550 ok", "bn"), "০১৬৩২-৩৫২৫৫০ ok");
  assert.equal(toLocaleDigits("01632", "en"), "01632");
  assert.equal(toLatinDigits("১২০ tk"), "120 tk");
});

test("phone formatting and international links", () => {
  assert.equal(formatPhone("01632352550", "en"), "01632-352550");
  assert.equal(formatPhone("01632352550", "bn"), "০১৬৩২-৩৫২৫৫০");
  assert.equal(toE164("01632352550"), "+8801632352550");
  assert.equal(toE164("+880 1632-352550"), "+8801632352550");
  assert.equal(toE164("12345"), null);
  assert.equal(whatsappUrl("01632352550"), "https://wa.me/8801632352550");
  assert.equal(whatsappUrl("abc"), null);
});
