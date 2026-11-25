import assert from "node:assert/strict";
import { test } from "node:test";
import { pageWindow } from "@/features/catalog/pagination";

test("a few pages are all listed", () => {
  assert.deepEqual(pageWindow(1, 1), [1]);
  assert.deepEqual(pageWindow(2, 4), [1, 2, 3, 4]);
});

test("long lists keep first, last and the neighbours of the current page", () => {
  assert.deepEqual(pageWindow(1, 20), [1, 2, "gap", 20]);
  assert.deepEqual(pageWindow(10, 20), [1, "gap", 9, 10, 11, "gap", 20]);
  assert.deepEqual(pageWindow(20, 20), [1, "gap", 19, 20]);
});

test("a hole of one page is filled instead of shown as a gap", () => {
  assert.deepEqual(pageWindow(4, 9), [1, 2, 3, 4, 5, "gap", 9]);
  assert.deepEqual(pageWindow(3, 6), [1, 2, 3, 4, 5, 6]);
  assert.deepEqual(pageWindow(5, 7), [1, "gap", 4, 5, 6, 7]);
});
