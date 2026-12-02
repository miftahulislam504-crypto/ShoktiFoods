import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import en from "@/messages/en.json";
import bn from "@/messages/bn.json";
import { callGroq, DEFAULT_MODEL, groqConfig, GroqError } from "@/lib/ai-seo/groq";

const read = (file: string) => readFileSync(file, "utf8");
const sql = read("supabase/migrations/20261202100100_ai_seo_jobs.sql").replace(/--.*$/gm, "");
const view = read("supabase/migrations/20261202100000_search_keywords.sql").replace(/--.*$/gm, "");
const messages = [{ role: "user" as const, content: "hi" }];
const config = { apiKey: "k", model: DEFAULT_MODEL };
const reply = (content: string, finish = "stop") =>
  new Response(JSON.stringify({ choices: [{ message: { content }, finish_reason: finish }] }), { status: 200 });

test("Groq is off without a key, and the model can be set without a code change", () => {
  assert.equal(groqConfig({}), null);
  assert.equal(groqConfig({ GROQ_API_KEY: " " }), null);
  assert.deepEqual(groqConfig({ GROQ_API_KEY: "k" }), { apiKey: "k", model: DEFAULT_MODEL });
  assert.equal(groqConfig({ GROQ_API_KEY: "k", GROQ_MODEL: "other/model" })?.model, "other/model");
});

test("the request asks for JSON, sends the key as a header and reasoning effort only for gpt-oss models", async () => {
  const seen: { url: string; init: RequestInit }[] = [];
  const fake = async (url: string, init: RequestInit) => { seen.push({ url, init }); return reply('{"a":"b"}'); };
  assert.equal(await callGroq(config, messages, fake), '{"a":"b"}');
  const body = JSON.parse(String(seen[0].init.body));
  assert.equal(seen[0].url, "https://api.groq.com/openai/v1/chat/completions");
  assert.deepEqual(body.response_format, { type: "json_object" });
  assert.equal(body.reasoning_effort, "low");
  assert.equal((seen[0].init.headers as Record<string, string>).Authorization, "Bearer k");
  await callGroq({ apiKey: "k", model: "llama-3.3-70b-versatile" }, messages, fake);
  assert.equal("reasoning_effort" in JSON.parse(String(seen[1].init.body)), false);
});

test("a rate limit is retried once; a wrong key is fatal at once; other client errors are not retried", async () => {
  let calls = 0;
  const limited = async () => (++calls === 1 ? new Response("", { status: 429 }) : reply("{}"));
  assert.equal(await callGroq(config, messages, limited, 0), "{}");
  assert.equal(calls, 2);

  calls = 0;
  await assert.rejects(callGroq(config, messages, async () => { calls++; return new Response("", { status: 401 }); }, 0),
    (e: unknown) => e instanceof GroqError && e.fatal);
  assert.equal(calls, 1);

  calls = 0;
  await assert.rejects(callGroq(config, messages, async () => { calls++; return new Response("", { status: 400 }); }, 0), /400/);
  assert.equal(calls, 1);
});

test("an answer cut short or empty is an error, never saved", async () => {
  await assert.rejects(callGroq(config, messages, async () => reply("{}", "length"), 0), /short/);
  await assert.rejects(callGroq(config, messages, async () => reply("  "), 0), /empty/);
});

test("the migration queues on publish, cancels on unpublish, and locks the tables to the server", () => {
  assert.match(sql, /create trigger products_ai_seo\s+after insert or update of status on public\.products/);
  assert.match(sql, /create trigger categories_ai_seo\s+after insert or update of status on public\.categories/);
  assert.match(sql, /now\(\) \+ interval '1 hour'/);
  assert.match(sql, /for update skip locked/);
  assert.match(sql, /revoke execute on function public\.claim_ai_seo_jobs\(integer\) from public, anon, authenticated;\s+grant execute on function public\.claim_ai_seo_jobs\(integer\) to service_role;/);
  assert.match(sql, /revoke insert, update, delete on public\.ai_seo_jobs, public\.ai_seo_log from authenticated/);
});

test("the search view keeps its old columns in order and adds search_keywords last", () => {
  const old = read("supabase/migrations/20261122090100_product_listing.sql").replace(/--.*$/gm, "");
  const columns = (text: string) => [...text.split(/\bfrom public\.products p\b/)[0].matchAll(/\bas (\w+),?|p\.(search_keywords)\b/g)].map((m) => m[1] ?? m[2]);
  assert.deepEqual(columns(view.slice(view.indexOf("create or replace view"))).slice(0, -1), columns(old));
  assert.equal(columns(view.slice(view.indexOf("create or replace view"))).at(-1), "search_keywords");
  assert.match(read("src/features/catalog/listing.ts"), /search_keywords\.ilike\.\$\{term\}/);
});

test("the workflow only passes the secret through env, calls the route and stops when nothing is left", () => {
  const text = read(".github/workflows/ai-seo.yml");
  assert.match(text, /schedule:\n\s+- cron: "/);
  assert.match(text, /workflow_dispatch:/);
  assert.match(text, /permissions: \{\}/);
  assert.match(text, /cancel-in-progress: false/);
  for (const line of text.split("\n").filter((l) => l.includes("secrets."))) {
    assert.match(line, /^\s+[A-Z_]+: \$\{\{ secrets\.[A-Z_]+ \}\}$/);
  }
  assert.match(text, /\/api\/seo\/run/);
  assert.match(text, /\[ "\$\{claimed:-0\}" -gt 0 \] \|\| break/);
});

test("the route refuses anything but an authorised POST and never returns generated text", () => {
  const route = read("src/app/api/seo/run/route.ts");
  assert.match(route, /export async function POST/);
  assert.equal(/export (async )?function GET|export const GET/.test(route), false);
  assert.match(route, /isAuthorized\(request\.headers\.get\("authorization"\), process\.env\.SEO_CRON_SECRET\)/);
  assert.match(route, /Cache-Control": "no-store"/);
});

test("the Groq key is read on the server only and never reaches browser code", () => {
  for (const file of ["src/lib/ai-seo/run.ts", "src/lib/ai-seo/store.ts"]) assert.match(read(file), /import "server-only"/);
  assert.equal(/NEXT_PUBLIC_(GROQ|SEO)/.test(read(".env.example")), false);
  assert.match(read(".env.example"), /^GROQ_API_KEY=$/m);
  assert.match(read(".env.example"), /^SEO_CRON_SECRET=$/m);
});

test("the admin box and the keywords field have text in both languages", () => {
  const text = (messages: unknown) => (messages as { admin: { products: Record<string, unknown> } }).admin.products;
  for (const key of ["searchKeywords", "searchKeywordsHint", "aiNoteTitle", "aiNoteBody"]) {
    assert.ok(text(en)[key], `en ${key}`);
    assert.ok(text(bn)[key], `bn ${key}`);
  }
});
