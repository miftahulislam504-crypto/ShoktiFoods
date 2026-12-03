import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const css = readFileSync("src/styles/tokens.css", "utf8");
const entry = readFileSync("src/app/globals.css", "utf8");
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

test("globals.css pulls in every style file", () => {
  for (const file of ["tokens", "base", "surfaces", "motion"]) {
    assert.match(entry, new RegExp(`@import "\\.\\./styles/${file}\\.css";`), file);
  }
});

test("the botanical palette is in the theme: forest green, soft green page, terracotta accent", () => {
  assert.equal(c("primary"), "#245B3B");
  assert.equal(c("primary-dark"), "#173E2B");
  assert.equal(c("page"), "#F3F7F1");
  assert.equal(c("soft"), "#EAF3E8");
  assert.equal(c("line"), "#E2EAE0");
  assert.equal(c("heading"), "#1E2A21");
  assert.ok(theme.has("accent"));
});

test("text colours reach 4.5:1 on the page colour, white cards, soft green and sage", () => {
  for (const text of ["heading", "body", "muted", "primary"]) {
    for (const ground of [c("page"), "#FFFFFF", c("soft"), c("sage"), c("surface-muted")]) {
      assert.ok(contrast(c(text), ground) >= 4.5, `${text} on ${ground}: ${contrast(c(text), ground).toFixed(2)}`);
    }
  }
});

test("accent and error text reach 4.5:1 on the page colour and on white", () => {
  for (const text of ["accent", "error", "success"]) {
    for (const ground of [c("page"), "#FFFFFF"]) {
      assert.ok(contrast(c(text), ground) >= 4.5, `${text} on ${ground}: ${contrast(c(text), ground).toFixed(2)}`);
    }
  }
});

test("white text on the green and terracotta fills reaches 4.5:1; input borders reach 3:1", () => {
  assert.ok(contrast("#FFFFFF", c("primary")) >= 4.5);
  assert.ok(contrast("#FFFFFF", c("primary-dark")) >= 4.5);
  assert.ok(contrast("#FFFFFF", c("accent")) >= 4.5);
  assert.ok(contrast(c("field"), "#FFFFFF") >= 3);
  assert.ok(contrast(c("field"), c("page")) >= 3);
});

test("light text on the dark green footer reaches 4.5:1", () => {
  assert.ok(contrast("#FFFFFF", c("primary-dark")) >= 4.5);
  assert.ok(contrast("#CFDCD2", c("primary-dark")) >= 4.5);
});

test("docs/phase-2/design-tokens.json matches the theme", () => {
  const pairs: Record<string, string> = {
    primary: "primary", primaryDark: "primary-dark", accent: "accent", page: "page", softGreen: "soft", paleSage: "sage",
    surfaceMuted: "surface-muted", heading: "heading", body: "body", mutedText: "muted", fieldBorder: "field",
    border: "line", error: "error", success: "success", leaf: "leaf", gold: "gold",
  };
  for (const [json, name] of Object.entries(pairs)) assert.equal(tokens[json]?.toUpperCase(), c(name), json);
});
