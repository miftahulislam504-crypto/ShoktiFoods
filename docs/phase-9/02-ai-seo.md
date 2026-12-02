# AI-written SEO text (Groq)

Status: built 2026-12-02. **Not run yet** (see "Before you rely on it").

## What it does

One hour after the shop owner publishes a **product** or **category**, the site fills what was left blank, in this order of care:

| Blank | What the AI does |
| --- | --- |
| Summary, description, origin, ingredients, storage in one language only | Translates the other language faithfully. If both languages are empty nothing is written: the AI never invents a description. |
| SEO title, SEO description (Bengali, English) | Writes them from the name, text, sizes and details the owner entered. Limits are the admin form's: 70 and 170 characters. |
| Search keywords (products) | Banglish spellings, English names and common search phrases (for example `modhu, madhu, khati modhu`). Used only by the shop search, so someone typing `modhu` finds the Bengali honey page. |
| Photo descriptions (alt text) | Built from the product or category name in each language. No AI call. |

Rules that never bend:

- **Text a person wrote is never changed.** Only empty fields are filled, and a field is written only if nobody saved the item since the AI read it.
- The AI sees only the item's own facts. It is told not to invent origin, certificates, health claims or numbers.
- Every answer is checked before saving: JSON shape, length limit, Bengali fields really in Bengali script, English fields free of Bengali, no HTML, links, Markdown or emoji. A failed field is asked once more with the reason; if it still fails it stays empty and the job is tried again later (4 tries).
- Everything the AI wrote is kept in `ai_seo_log`. On a product's admin page a box **Written by AI** lists the fields that still hold the AI's text. Editing a field removes it from the list.
- Publishing again restarts the one-hour wait. Moving a product back to draft cancels an open job.
- Existing published items are not touched (they have no job). To include them, see "Run it for items that are already published".

## How it runs

1. A database trigger creates a job (`ai_seo_jobs`) when an item becomes published, due in one hour.
2. `.github/workflows/ai-seo.yml` runs every 30 minutes and calls `POST /api/seo/run` with a secret. So the text appears 60 to 90 minutes after publishing.
3. The route takes one due job per call (`claim_ai_seo_jobs`, safe if two runs overlap), calls Groq, saves, and answers with counts only. The workflow calls again until nothing is left (at most 20 jobs per run).

The Groq key lives only in Cloudflare. GitHub holds only the shared secret that opens the route.

## Set up (once, about 15 minutes)

1. **Database.** Run `supabase/migrations/20261202100000_search_keywords.sql` and then `20261202100100_ai_seo_jobs.sql` in the Supabase SQL editor (or the whole `supabase/setup/all-in-one.sql` on a new project).
2. **Groq key.** Create one at console.groq.com. Check the model name on console.groq.com/docs/models: the default is `openai/gpt-oss-120b`. To change it, set `GROQ_MODEL` (no code edit).
3. **Cloudflare** (Workers, shoktifoods, Settings, Variables and Secrets, add as **Secret**; or `npx wrangler secret put NAME`):

| Secret | Value |
| --- | --- |
| `GROQ_API_KEY` | The Groq key |
| `SEO_CRON_SECRET` | A long random phrase, 24 or more characters. Make one with `openssl rand -base64 32`. |
| `GROQ_MODEL` | Optional |

   Deploy again after adding them.
4. **GitHub** (Settings, Secrets and variables, Actions): add the secret `SEO_CRON_SECRET` with **the same value**. Then, on the **Variables** tab, add `SITE_URL` = the Worker's workers.dev address, for example `https://shoktifoods.<your-name>.workers.dev` (Cloudflare, Workers, shoktifoods, Settings, Domains & routes shows it; switch the workers.dev route on if it is off). Without this, Cloudflare's free Bot Fight Mode usually shows GitHub a bot check (HTTP 403). The page canonical links still point to `shoktifoods.com`, so the workers.dev address does not create duplicate pages for Google.
5. **Try it.** Actions, AI SEO text, Run workflow. A line like `call 1: HTTP 200 {"claimed":0,"done":0,"retry":0}` means it works and nothing was due.

## Test it with one product

1. In the admin panel create a product with a Bengali name, an English name and a Bengali description only. Add a size and a photo. Publish it.
2. In the Supabase SQL editor make the job due now: `update public.ai_seo_jobs set due_at = now() where entity = 'product' and done_at is null;`
3. Run the workflow by hand. Open the product in the admin panel: the **Written by AI** box lists what was filled. Read the Bengali and English text before trusting it on real products.

## Run it for items that are already published

```sql
insert into public.ai_seo_jobs (entity, entity_id, due_at)
select 'product', id, now() from public.products where status = 'published'
on conflict (entity, entity_id) do update set due_at = now(), done_at = null, claimed_at = null, tries = 0;
```

Use `'category'` and `public.categories` for categories. The workflow then works through them, 20 a run.

## If something is wrong

| Sign | Cause and fix |
| --- | --- |
| Workflow says HTTP 401 | `SEO_CRON_SECRET` differs between GitHub and Cloudflare, or is shorter than 24 characters. |
| HTTP 503 | `GROQ_API_KEY` is not set on Cloudflare (or the site was not deployed after adding it). |
| HTTP 502 | Groq refused the key. Check it and the model name. The jobs are given back and no try is used up. |
| HTTP 403 and a page full of `__cf_chl` in the log | Cloudflare's bot check answered instead of the site. On the free plan, Bot Fight Mode **cannot be skipped by a WAF rule** (Cloudflare's own documentation says so). Fix: set the GitHub variable `SITE_URL` to the workers.dev address (step 4). Other ways: turn Bot Fight Mode off (Security, Settings, Bot traffic), which weakens protection for the whole shop, or use a paid plan with Super Bot Fight Mode, which accepts a skip rule. |
| A job keeps `tries = 4` | Look at `last_error` in `ai_seo_jobs`. After fixing the cause: `update public.ai_seo_jobs set tries = 0, claimed_at = null where done_at is null;` |
| Bad Bengali | Try another `GROQ_MODEL`. Models differ a lot in Bengali. Compare on three or four products first. |

## Cost and limits

- Groq: one or two calls per published item. Check the free-tier limits on the Groq console.
- GitHub Actions: the repository is private, which gives 2,000 free minutes a month. A run every 30 minutes uses about 1,440 (each idle run is billed as 1 minute), and the backups use roughly 100 more. To halve it, change `*/30` to `0 * * * *` in the workflow (text then appears after 1 to 2 hours). GitHub also switches scheduled workflows off after 60 days without a commit; a new commit or **Enable workflow** turns it on again.
- Cloudflare: each call is its own request with one job, to stay inside the Worker's time and subrequest limits.

## Before you rely on it

Written and unit-tested without network, a database or Groq. Not yet done: running the migration; the triggers; `claim_ai_seo_jobs` through the service role; the `updated_at` equality check in `saveValues` against PostgREST; a real Groq call (model name, `json_object` mode, Bengali quality); the admin box and the new search keywords field; the workflow. Do the "Test it with one product" steps and send back any error.

## Where the code is

| Part | File |
| --- | --- |
| Search keywords column and search view | `supabase/migrations/20261202100000_search_keywords.sql` |
| Tables, triggers, claim function | `supabase/migrations/20261202100100_ai_seo_jobs.sql` |
| What may be filled | `src/lib/ai-seo/fields.ts`, `facts.ts` |
| Instructions to the AI, checks, retry | `prompt.ts`, `validate.ts`, `generate.ts` |
| Groq call | `groq.ts` |
| Database work and one run | `store.ts`, `run.ts` |
| Route and its secret | `src/app/api/seo/run/route.ts`, `auth.ts` |
| Admin box | `src/components/admin/product/AiSeoNote.tsx`, `written.ts` |
| Scheduler | `.github/workflows/ai-seo.yml` |
| Tests | `tests/ai-seo*.test.ts` |
