import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const read = (path: string) => readFileSync(path, "utf8");
interface Wrangler {
  name: string;
  main: string;
  assets: { directory: string; binding: string };
  compatibility_date: string;
  compatibility_flags: string[];
  services: { binding: string; service: string }[];
  images: { binding: string };
  vars: Record<string, string>;
  r2_buckets?: { binding: string }[];
}
const wrangler = JSON.parse(read("wrangler.jsonc").replace(/^\s*\/\/.*$/gm, "")) as Wrangler;
const openNext = read("open-next.config.ts");

test("wrangler points at the OpenNext build output with the flags the adapter needs", () => {
  assert.equal(wrangler.main, ".open-next/worker.js");
  assert.deepEqual(wrangler.assets, { directory: ".open-next/assets", binding: "ASSETS" });
  assert.ok(wrangler.compatibility_flags.includes("nodejs_compat"));
  assert.ok(wrangler.compatibility_flags.includes("global_fetch_strictly_public"));
  assert.ok(wrangler.compatibility_date >= "2024-09-23", "nodejs_compat needs a date from 2024-09-23");
});

test("the self-reference service points at this worker", () => {
  const self = wrangler.services.find((s) => s.binding === "WORKER_SELF_REFERENCE");
  assert.equal(self?.service, wrangler.name);
});

test("image resizing is on (Cloudflare Images binding) and next.config keeps the Supabase source allowed", () => {
  assert.deepEqual(wrangler.images, { binding: "IMAGES" });
  assert.match(read("next.config.ts"), /remotePatterns/);
});

test("the launch setup has no cache resources, and open-next.config agrees with wrangler", () => {
  assert.equal(wrangler.vars.SHARED_CONTENT_CACHE, "off");
  const wantsR2 = /r2-incremental-cache/.test(openNext);
  const hasR2 = (wrangler.r2_buckets ?? []).some((b) => b.binding === "NEXT_INC_CACHE_R2_BUCKET");
  assert.equal(wantsR2, hasR2, "R2 cache in open-next.config.ts and the R2 binding in wrangler.jsonc must go together");
  assert.match(openNext, /defineCloudflareConfig/);
});

test("no secret or Supabase key is committed in wrangler.jsonc", () => {
  const vars = Object.keys(wrangler.vars);
  assert.deepEqual(vars.filter((k) => /SECRET|KEY|TOKEN|PASSWORD/i.test(k)), []);
  assert.ok(!/eyJ[A-Za-z0-9_-]{20,}/.test(read("wrangler.jsonc")), "looks like a JWT key");
});

test("build output and local secrets are ignored by git; static build files are cached for a year", () => {
  const ignore = read(".gitignore");
  for (const entry of [".open-next/", ".dev.vars", ".wrangler/"]) assert.ok(ignore.includes(entry), entry);
  assert.match(read("public/_headers"), /\/_next\/static\/\*\s+Cache-Control: public,max-age=31536000,immutable/);
});

test("the Cloudflare scripts exist and the adapter and Wrangler are dependencies", () => {
  const pkg = JSON.parse(read("package.json"));
  assert.match(pkg.scripts["cf:deploy"], /opennextjs-cloudflare build && opennextjs-cloudflare deploy/);
  assert.match(pkg.scripts["cf:preview"], /opennextjs-cloudflare preview/);
  assert.ok(pkg.dependencies["@opennextjs/cloudflare"]);
  assert.ok(pkg.devDependencies.wrangler);
  assert.equal(pkg.scripts.build, "next build", "opennextjs-cloudflare runs this script");
});
