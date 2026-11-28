import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { allowsFraming, buildCsp, cspHeaderName, parseFrameAncestors } from "@/lib/csp";

const SUPABASE = "https://abcd.supabase.co";
const directive = (csp: string, name: string) => csp.split("; ").find((d) => d.startsWith(`${name} `)) ?? "";

test("production policy forbids framing, plugins, foreign form posts and eval", () => {
  const csp = buildCsp({ supabaseUrl: SUPABASE });
  assert.match(directive(csp, "frame-ancestors"), /'none'/);
  assert.match(directive(csp, "object-src"), /'none'/);
  assert.match(directive(csp, "base-uri"), /'self'/);
  assert.match(directive(csp, "form-action"), /^form-action 'self'$/);
  assert.ok(!directive(csp, "script-src").includes("'unsafe-eval'"));
  assert.ok(csp.endsWith("upgrade-insecure-requests"));
});

test("images and connections may reach the Supabase project, nothing else outside the site", () => {
  const csp = buildCsp({ supabaseUrl: `${SUPABASE}/some/path` });
  assert.ok(directive(csp, "img-src").includes(SUPABASE));
  assert.ok(directive(csp, "connect-src").includes(SUPABASE));
  assert.ok(!/https?:\/\/(?!abcd\.supabase\.co|static\.cloudflareinsights\.com|cloudflareinsights\.com)/.test(csp));
  assert.ok(!csp.includes("*"));
});

test("a missing or invalid Supabase URL is simply left out", () => {
  for (const supabaseUrl of [undefined, null, "", "not a url"]) {
    const csp = buildCsp({ supabaseUrl });
    assert.ok(!csp.includes("supabase"));
    assert.match(directive(csp, "img-src"), /'self' data: blob:$/);
  }
});

test("development adds eval and websockets for hot reload, and no HTTPS upgrade", () => {
  const csp = buildCsp({ supabaseUrl: SUPABASE, development: true });
  assert.ok(directive(csp, "script-src").includes("'unsafe-eval'"));
  assert.ok(directive(csp, "connect-src").includes("ws:"));
  assert.ok(!csp.includes("upgrade-insecure-requests"));
});

test("CSP_REPORT_ONLY switches the header to report-only", () => {
  assert.equal(cspHeaderName(undefined), "Content-Security-Policy");
  assert.equal(cspHeaderName("0"), "Content-Security-Policy");
  assert.equal(cspHeaderName("1"), "Content-Security-Policy-Report-Only");
  assert.equal(cspHeaderName("true"), "Content-Security-Policy-Report-Only");
});

test("middleware puts the policy on every response, and production sends HSTS", () => {
  const middleware = readFileSync("src/middleware.ts", "utf8");
  assert.match(middleware, /response\.headers\.set\(\s*cspHeaderName\(process\.env\.CSP_REPORT_ONLY\)/);
  assert.match(readFileSync("next.config.ts", "utf8"), /Strict-Transport-Security[\s\S]*NODE_ENV|NODE_ENV[\s\S]*Strict-Transport-Security/);
});

test("framing is blocked unless ALLOWED_FRAME_ANCESTORS names sites", () => {
  for (const frameAncestors of [undefined, null, "", "   ", "javascript:alert(1)", "not a site"]) {
    assert.equal(directive(buildCsp({ frameAncestors }), "frame-ancestors"), "frame-ancestors 'none'");
    assert.equal(allowsFraming(frameAncestors), false);
  }
  assert.equal(directive(buildCsp({ frameAncestors: "*" }), "frame-ancestors"), "frame-ancestors *");
  assert.equal(directive(buildCsp({ frameAncestors: "https://a.example.com, https://*.b.dev http://localhost:3000" }), "frame-ancestors"),
    "frame-ancestors https://a.example.com https://*.b.dev http://localhost:3000");
  assert.deepEqual(parseFrameAncestors("https://a.example.com *"), ["*"]);
  assert.deepEqual(parseFrameAncestors("https://a.example.com; script-src *"), []);
  assert.deepEqual(parseFrameAncestors("https://a.example.com typo *"), []);
  assert.equal(allowsFraming("https://a.example.com"), true);
});

test("X-Frame-Options comes from the middleware, only while framing is not allowed", () => {
  const middleware = readFileSync("src/middleware.ts", "utf8");
  assert.match(middleware, /if \(!allowsFraming\(frameAncestors\)\) response\.headers\.set\("X-Frame-Options", "DENY"\)/);
  assert.ok(!readFileSync("next.config.ts", "utf8").includes('"X-Frame-Options"'));
});
