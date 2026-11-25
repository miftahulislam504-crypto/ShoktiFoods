import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const css = readFileSync("src/app/globals.css", "utf8");
const tokens = JSON.parse(readFileSync("docs/phase-2/design-tokens.json", "utf8")).color as Record<string, string>;
const theme = new Map([...css.matchAll(/--color-([a-z-]+):\s*(#[0-9a-fA-F]{6});/g)].map((m) => [m[1], m[2].toUpperCase()]));

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}
const c = (name: string) => theme.get(name)!;

test("the owner's palette is in the theme: deep green, warm off-white page, terracotta accent", () => {
  assert.equal(c("primary"), "#1F5A3D");
  assert.equal(c("page"), "#F2EFE7");
  assert.equal(c("line"), "#DDD8CB");
  assert.equal(c("heading"), "#1C231F");
  assert.equal(c("body"), "#5B645E");
  assert.ok(theme.has("accent"));
});

test("text colours reach 4.5:1 on the page colour and on white cards", () => {
  for (const text of ["heading", "body", "muted", "primary"]) {
    for (const ground of [c("page"), "#FFFFFF", c("soft"), c("sage")]) {
      assert.ok(contrast(c(text), ground) >= 4.5, `${text} on ${ground}: ${contrast(c(text), ground).toFixed(2)}`);
    }
  }
});

test("white text on the green and terracotta fills reaches 4.5:1; input borders reach 3:1", () => {
  assert.ok(contrast("#FFFFFF", c("primary")) >= 4.5);
  assert.ok(contrast("#FFFFFF", c("primary-dark")) >= 4.5);
  assert.ok(contrast("#FFFFFF", c("accent")) >= 4.5);
  assert.ok(contrast(c("field"), "#FFFFFF") >= 3);
});

test("docs/phase-2/design-tokens.json matches the theme", () => {
  const pairs: Record<string, string> = {
    primary: "primary", primaryDark: "primary-dark", accent: "accent", page: "page", softGreen: "soft", paleSage: "sage",
    heading: "heading", body: "body", mutedText: "muted", fieldBorder: "field", border: "line", error: "error",
  };
  for (const [json, name] of Object.entries(pairs)) assert.equal(tokens[json]?.toUpperCase(), c(name), json);
});
