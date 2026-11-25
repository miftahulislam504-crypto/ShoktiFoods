import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import en from "@/messages/en.json";
import bn from "@/messages/bn.json";
import { clientIp, rateBuckets, RATE_POLICIES, sha256Hex } from "@/lib/rate-limit/policy";

const headers = (init: Record<string, string>) => ({ get: (name: string) => init[name.toLowerCase()] ?? null });
const sql = readFileSync("supabase/migrations/20261124100100_rate_limits.sql", "utf8").replace(/--.*$/gm, "");

test("the client address comes from Cloudflare first, then forwarding headers", () => {
  assert.equal(clientIp(headers({ "cf-connecting-ip": "203.0.113.9", "x-forwarded-for": "10.0.0.1" })), "203.0.113.9");
  assert.equal(clientIp(headers({ "x-forwarded-for": "198.51.100.7, 10.0.0.1" })), "198.51.100.7");
  assert.equal(clientIp(headers({ "x-real-ip": "2001:DB8::1" })), "2001:db8::1");
});

test("a missing or malformed address gives null instead of a shared bucket", () => {
  assert.equal(clientIp(headers({})), null);
  assert.equal(clientIp(headers({ "x-forwarded-for": "<script>" })), null);
  assert.equal(clientIp(headers({ "cf-connecting-ip": "1".repeat(70) })), null);
});

test("sha256Hex matches the known value", async () => {
  assert.equal(await sha256Hex("abc"), "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
});

test("buckets are hashed, never contain the address or phone, and stay within the column limit", async () => {
  const buckets = await rateBuckets("checkout", { ip: "203.0.113.9", id: "01711223344" });
  assert.equal(buckets.length, 2);
  for (const b of buckets) {
    assert.ok(!b.bucket.includes("203.0.113.9") && !b.bucket.includes("01711223344"));
    assert.ok(b.bucket.length <= 200);
  }
  assert.deepEqual(buckets.map((b) => b.limit), [RATE_POLICIES.checkout.ip.limit, RATE_POLICIES.checkout.id.limit]);
});

test("identity is compared case-insensitively and an empty identity adds no counter", async () => {
  const a = await rateBuckets("signIn", { ip: null, id: " User@Example.com " });
  const b = await rateBuckets("signIn", { ip: null, id: "user@example.com" });
  assert.deepEqual(a, b);
  assert.equal((await rateBuckets("signIn", { ip: null, id: "  " })).length, 0);
  assert.equal((await rateBuckets("signUp", { ip: "203.0.113.9", id: "x@y.z" })).length, 1);
});

test("limits are generous per address (shared mobile networks) and stricter per identity", () => {
  for (const policy of Object.values(RATE_POLICIES)) {
    assert.ok(policy.ip.limit >= 10);
    if ("id" in policy) assert.ok(policy.id.limit < policy.ip.limit);
  }
});

test("the database function is for the service role only, validates input and cleans up", () => {
  assert.match(sql, /revoke execute on function public\.rate_limit_hit\(text, integer, integer\) from public, anon, authenticated/);
  assert.match(sql, /grant execute on function public\.rate_limit_hit\(text, integer, integer\) to service_role/);
  assert.match(sql, /raise exception 'ERR_INVALID_INPUT'/);
  assert.match(sql, /on conflict \(bucket, window_start\) do update set hits = r\.hits \+ 1/);
  assert.match(sql, /revoke all on public\.rate_limits from anon, authenticated/);
  assert.match(sql, /delete from public\.rate_limits where window_start < now\(\) - interval '1 day'/);
});

test("checkout and the account forms are limited, and the refusal has a message in both languages", () => {
  const wired: [string, RegExp][] = [
    ["src/features/orders/place-order.ts", /checkRateLimit\("checkout", normalizePhone\(data\.phone\)\)[\s\S]*tooManyAttempts/],
    ["src/features/auth/sign-in.ts", /checkRateLimit\("signIn", parsed\.data\.email\)/],
    ["src/features/auth/sign-up.ts", /checkRateLimit\("signUp"\)/],
    ["src/features/auth/password.ts", /checkRateLimit\("forgotPassword", parsed\.data\.email\)/],
  ];
  for (const [file, pattern] of wired) assert.match(readFileSync(file, "utf8"), pattern, file);
  for (const messages of [en, bn]) {
    assert.ok(messages.auth.errors.tooManyAttempts);
    assert.ok(messages.checkout.errors.tooManyAttempts);
  }
});

test("a fault in the limiter never blocks a customer", () => {
  const check = readFileSync("src/lib/rate-limit/check.ts", "utf8");
  assert.match(check, /catch \(error\)[\s\S]*return true;/);
});

test("the limits confirmed by the owner: checkout 5 per phone and 10 per address, sign-in 5 per e-mail", () => {
  assert.deepEqual(RATE_POLICIES.checkout, { ip: { limit: 10, windowSeconds: 600 }, id: { limit: 5, windowSeconds: 600 } });
  assert.equal(RATE_POLICIES.signIn.id.limit, 5);
  assert.equal(RATE_POLICIES.signIn.id.windowSeconds, 900);
});
