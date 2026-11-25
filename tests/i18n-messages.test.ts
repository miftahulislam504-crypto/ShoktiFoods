import assert from "node:assert/strict";
import { test } from "node:test";
import bn from "@/messages/bn.json";
import en from "@/messages/en.json";

function flatten(obj: Record<string, unknown>, prefix = ""): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [key, value] of Object.entries(obj)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (value && typeof value === "object") Object.assign(out, flatten(value as Record<string, unknown>, path));
    else out[path] = String(value);
  }
  return out;
}

const bnFlat = flatten(bn);
const enFlat = flatten(en);

test("Bengali and English have exactly the same keys", () => {
  assert.deepEqual(Object.keys(bnFlat).sort(), Object.keys(enFlat).sort());
});

test("no message is empty", () => {
  for (const [key, value] of [...Object.entries(bnFlat), ...Object.entries(enFlat)]) {
    assert.notEqual(value.trim(), "", `empty message: ${key}`);
  }
});

test("no emoji in any message", () => {
  const emoji = /\p{Extended_Pictographic}/u;
  for (const [key, value] of [...Object.entries(bnFlat), ...Object.entries(enFlat)]) {
    assert.ok(!emoji.test(value), `emoji in ${key}`);
  }
});

test("Bengali messages are Bengali, English messages contain no Bengali (except language names)", () => {
  const bengali = /[\u0980-\u09FF]/;
  assert.ok(bengali.test(bnFlat["auth.signIn.title"]));
  for (const [key, value] of Object.entries(enFlat)) {
    if (key === "common.bn" || key === "common.en") continue;
    assert.ok(!bengali.test(value), `Bengali text in English file: ${key}`);
  }
});
