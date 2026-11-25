import assert from "node:assert/strict";
import { test } from "node:test";
import { isWideImage, labelStyle } from "@/lib/category-label";

test("the honey photo counts as wide, squares and missing sizes do not", () => {
  assert.equal(isWideImage(773, 379), true);
  assert.equal(isWideImage(343, 344), false);
  assert.equal(isWideImage(null, null), false);
});

test("a label box covers the patched area from its left edge to the photo edge", () => {
  const style = labelStyle({ left: 75.94, top: 19, height: 30.08 }, true);
  assert.equal(style.left, "75.94%");
  assert.equal(style.right, 0);
  assert.equal(style.top, "19%");
  assert.equal(style.height, "30.08%");
});

test("without a label box the pill is a compact tag at the top right", () => {
  const style = labelStyle(null, false);
  assert.equal(style.right, 0);
  assert.equal(style.left, undefined);
  assert.equal(style.height, undefined);
});

test("wide and square tiles use different font scales", () => {
  const box = { left: 60, top: 5, height: 25 };
  assert.notEqual(labelStyle(box, true).fontSize, labelStyle(box, false).fontSize);
});
