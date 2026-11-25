import assert from "node:assert/strict";
import { test } from "node:test";
import { bool, int, isSlug, minorToTaka, nullEmpty, optStr, readFields, str, takaToMinor } from "@/features/admin/form";
import { moveItem } from "@/features/admin/reorder";

const form = (entries: Record<string, string>) => {
  const fd = new FormData();
  for (const [k, v] of Object.entries(entries)) fd.set(k, v);
  return fd;
};

test("form readers trim, and treat missing fields as empty", () => {
  const fd = form({ a: "  hi  ", b: "", on: "on", n: "42" });
  assert.equal(str(fd, "a"), "hi");
  assert.equal(str(fd, "missing"), "");
  assert.equal(optStr(fd, "b"), null);
  assert.equal(optStr(fd, "a"), "hi");
  assert.equal(bool(fd, "on"), true);
  assert.equal(bool(fd, "missing"), false);
  assert.equal(int(fd, "n"), 42);
});

test("int accepts Bengali digits and rejects text", () => {
  assert.equal(int(form({ n: "১২" }), "n"), 12);
  assert.equal(int(form({ n: "-5" }), "n"), -5);
  assert.equal(int(form({ n: "1.5" }), "n"), null);
  assert.equal(int(form({ n: "abc" }), "n"), null);
});

test("taka converts to exact poisha without floating point", () => {
  assert.equal(takaToMinor("120"), 12000);
  assert.equal(takaToMinor("1,250.50"), 125050);
  assert.equal(takaToMinor("0.1"), 10);
  assert.equal(takaToMinor("19.99"), 1999);
  assert.equal(takaToMinor("২৯৯৯"), 299900);
});

test("takaToMinor rejects empty, negative, too many decimals and text", () => {
  for (const bad of ["", "-5", "1.234", "abc", "1e3", "12.", ".5"]) assert.equal(takaToMinor(bad), null, bad);
});

test("minorToTaka shows the shortest exact amount and round-trips", () => {
  assert.equal(minorToTaka(12000), "120");
  assert.equal(minorToTaka(125050), "1250.5");
  assert.equal(minorToTaka(1999), "19.99");
  assert.equal(minorToTaka(5), "0.05");
  assert.equal(minorToTaka(null), "");
  for (const minor of [1, 10, 99, 100, 101, 12345, 299900]) assert.equal(takaToMinor(minorToTaka(minor)), minor);
});

test("slug rule matches the database check", () => {
  for (const ok of ["honey", "pure-honey-500g", "a1"]) assert.ok(isSlug(ok), ok);
  for (const bad of ["", "Honey", "-a", "a-", "a--b", "a b", "a_b", "a".repeat(81)]) assert.ok(!isSlug(bad), bad);
});

test("readFields and nullEmpty prepare form data for validation", () => {
  const data = readFields(form({ a: " x ", b: "" }), ["a", "b", "c"]);
  assert.deepEqual(data, { a: "x", b: "", c: "" });
  assert.deepEqual(nullEmpty(data, ["b", "c"]), { a: "x", b: null, c: null });
});

test("moveItem swaps neighbours and renumbers from 1", () => {
  assert.deepEqual(moveItem(["a", "b", "c"], "b", "up"), [{ id: "b", sort_order: 1 }, { id: "a", sort_order: 2 }, { id: "c", sort_order: 3 }]);
  assert.deepEqual(moveItem(["a", "b", "c"], "b", "down").map((r) => r.id), ["a", "c", "b"]);
});

test("moveItem does nothing at the ends or for an unknown id", () => {
  assert.deepEqual(moveItem(["a", "b"], "a", "up"), []);
  assert.deepEqual(moveItem(["a", "b"], "b", "down"), []);
  assert.deepEqual(moveItem(["a", "b"], "z", "up"), []);
});
