import assert from "node:assert/strict";
import { test } from "node:test";
import { isSharedCacheEnabled } from "@/lib/cache-mode";

test("the shared-content cache is on unless it is switched off", () => {
  assert.equal(isSharedCacheEnabled({}), true);
  assert.equal(isSharedCacheEnabled({ SHARED_CONTENT_CACHE: "" }), true);
  assert.equal(isSharedCacheEnabled({ SHARED_CONTENT_CACHE: "on" }), true);
});

test("off, 0 and false (any case, with spaces) switch it off", () => {
  for (const value of ["off", "OFF", " Off ", "0", "false", "FALSE"]) {
    assert.equal(isSharedCacheEnabled({ SHARED_CONTENT_CACHE: value }), false, value);
  }
});
