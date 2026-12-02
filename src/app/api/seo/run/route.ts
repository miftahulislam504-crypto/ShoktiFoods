import { isAuthorized } from "@/lib/ai-seo/auth";
import { GroqError } from "@/lib/ai-seo/groq";
import { runAiSeo } from "@/lib/ai-seo/run";

// Never cached; always runs when called.
export const dynamic = "force-dynamic";

/** Jobs per call. One is the default so a call stays short; the scheduler calls again while work is left. */
const DEFAULT_LIMIT = 1;
const MAX_LIMIT = 3;

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });

/**
 * Called by the scheduler (.github/workflows/ai-seo.yml) with
 * "Authorization: Bearer <SEO_CRON_SECRET>". Fills blank translations, SEO text and
 * search keywords of products and categories published at least an hour ago.
 */
export async function POST(request: Request) {
  if (!(await isAuthorized(request.headers.get("authorization"), process.env.SEO_CRON_SECRET))) {
    return json({ error: "unauthorized" }, 401);
  }
  const asked = Number(new URL(request.url).searchParams.get("limit"));
  const limit = Number.isInteger(asked) && asked >= 1 ? Math.min(asked, MAX_LIMIT) : DEFAULT_LIMIT;

  try {
    const summary = await runAiSeo(limit, process.env);
    if (!summary) return json({ error: "GROQ_API_KEY is not set" }, 503);
    return json(summary);
  } catch (error) {
    if (error instanceof GroqError && error.fatal) return json({ error: "Groq refused the key" }, 502);
    console.error("AI SEO run failed:", error instanceof Error ? error.message : error);
    return json({ error: "run failed" }, 500);
  }
}
