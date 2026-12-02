import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { runAiSeo } from "@/lib/ai-seo/run";

type Row = Record<string, unknown>;
const T1 = "2026-12-02T10:00:00.000000+00:00";

/** A small in-memory stand-in for the parts of the Supabase client that store.ts uses. */
function fakeDb(state: Record<string, Row[]>) {
  const query = (table: string) => {
    let op = "select";
    let values: Row | Row[] = {};
    const filters: [string, unknown][] = [];
    const match = () => (state[table] ?? []).filter((r) => filters.every(([c, v]) => r[c] === v));
    const run = () => {
      if (op === "insert") { state[table] = [...(state[table] ?? []), ...(values as Row[])]; return { data: null, error: null }; }
      if (op === "update") { const hit = match(); hit.forEach((r) => Object.assign(r, values)); return { data: hit.map((r) => ({ id: r.id })), error: null }; }
      return { data: match().map((r) => (table === "products" ? { ...r, category: state.categories[0], variants: state.variants, attributes: [] } : r)), error: null };
    };
    const q = {
      select: () => q,
      insert: (v: Row[]) => { op = "insert"; values = v; return q; },
      update: (v: Row) => { op = "update"; values = v; return q; },
      eq: (c: string, v: unknown) => { filters.push([c, v]); return q; },
      maybeSingle: async () => ({ data: (run().data as Row[])[0] ?? null, error: null }),
      then: (ok: (r: unknown) => unknown) => Promise.resolve(run()).then(ok),
    };
    return q;
  };
  return { rpc: async () => ({ data: state.claimed ?? [], error: null }), from: query } as never;
}

const answer = JSON.stringify({
  summary_en: "Honey from the Sundarbans.", description_en: "Flower honey, 500 grams.",
  seo_title_bn: "খাঁটি মধু ৫০০ গ্রাম", seo_title_en: "Pure Honey 500 g",
  seo_description_bn: "সুন্দরবনের ফুলের মধু, ৫০০ গ্রাম। সারা বাংলাদেশে ডেলিভারি।",
  seo_description_en: "Flower honey from the Sundarbans, 500 g. Delivery across Bangladesh.",
  search_keywords: "modhu, madhu, honey, khati modhu",
});
const groq = (body: string, status = 200) => async () =>
  new Response(JSON.stringify({ choices: [{ message: { content: body }, finish_reason: "stop" }] }), { status });

const world = (product: Row = {}): Record<string, Row[]> => ({
  products: [{ id: "p1", status: "published", updated_at: T1, name_bn: "খাঁটি মধু", name_en: "Pure Honey", summary_bn: "সুন্দরবনের মধু", description_bn: "ফুলের মধু, ৫০০ গ্রাম।", seo_title_en: "Mine", ...product }],
  categories: [{ name_bn: "মধু", name_en: "Honey" }], variants: [{ label_bn: "৫০০ গ্রাম", label_en: "500 g", is_active: true, sort_order: 1 }],
  product_images: [{ product_id: "p1", sort_order: 1, media: { id: "m1", alt_bn: "", alt_en: "Own alt" } }],
  media_assets: [{ id: "m1", alt_bn: "", alt_en: "Own alt" }],
  ai_seo_jobs: [{ id: 7, entity: "product", entity_id: "p1", tries: 1, done_at: null }], ai_seo_log: [],
  claimed: [{ id: 7, entity: "product", entity_id: "p1", tries: 1 }],
});
const env = { GROQ_API_KEY: "k" };
const realFetch = globalThis.fetch;
afterEach(() => { globalThis.fetch = realFetch; });

test("a due product gets its blanks filled; what the owner wrote stays exactly as it was", async () => {
  const state = world();
  globalThis.fetch = groq(answer);
  assert.deepEqual(await runAiSeo(1, env, fakeDb(state)), { claimed: 1, done: 1, retry: 0 });
  const p = state.products[0];
  assert.equal(p.summary_en, "Honey from the Sundarbans.");
  assert.equal(p.seo_title_bn, "খাঁটি মধু ৫০০ গ্রাম");
  assert.equal(p.seo_title_en, "Mine", "an existing SEO title is never replaced");
  assert.equal(p.summary_bn, "সুন্দরবনের মধু");
  assert.equal(p.search_keywords, "modhu, madhu, honey, khati modhu");
  assert.ok(state.ai_seo_jobs[0].done_at);
  assert.equal(state.ai_seo_log.some((l) => l.field === "seo_title_en"), false, "only AI text is logged");
  assert.ok(state.ai_seo_log.some((l) => l.field === "seo_title_bn" && l.entity === "product"));
});

test("photo descriptions are filled from the name, and an existing one is kept", async () => {
  const state = world();
  globalThis.fetch = groq(answer);
  await runAiSeo(1, env, fakeDb(state));
  assert.equal(state.media_assets[0].alt_bn, "খাঁটি মধু");
  assert.equal(state.media_assets[0].alt_en, "Own alt");
});

test("if the owner saves while the AI works, nothing is overwritten and the job is tried again later", async () => {
  const state = world();
  globalThis.fetch = async () => { state.products[0].updated_at = "2026-12-02T10:05:00+00:00"; return groq(answer)(); };
  assert.deepEqual(await runAiSeo(1, env, fakeDb(state)), { claimed: 1, done: 0, retry: 1 });
  assert.equal(state.products[0].seo_title_bn, undefined);
  assert.equal(state.ai_seo_jobs[0].done_at, null);
  assert.match(String(state.ai_seo_jobs[0].last_error), /edited/);
});

test("a product that is no longer published is closed without calling Groq", async () => {
  const state = world({ status: "draft" });
  let calls = 0;
  globalThis.fetch = async () => { calls += 1; return groq(answer)(); };
  assert.deepEqual(await runAiSeo(1, env, fakeDb(state)), { claimed: 1, done: 1, retry: 0 });
  assert.equal(calls, 0);
  assert.ok(state.ai_seo_jobs[0].done_at);
});

test("a wrong Groq key stops the run and gives the job back without using up a try", async () => {
  const state = world();
  globalThis.fetch = groq("{}", 401);
  await assert.rejects(runAiSeo(1, env, fakeDb(state)), /refused the key/);
  assert.equal(state.ai_seo_jobs[0].tries, 0);
  assert.equal(state.ai_seo_jobs[0].done_at, null);
});

test("without a Groq key nothing is taken", async () => {
  assert.equal(await runAiSeo(1, {}, fakeDb(world())), null);
});
