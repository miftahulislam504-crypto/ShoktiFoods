// Decides whether the shared-content cache is used. Pure, so a test can run it.
//
// On by default. On Cloudflare the launch setup leaves it OFF (SHARED_CONTENT_CACHE=off in wrangler.jsonc):
// the pages are rendered per request anyway, an admin change then shows at once, and no R2 bucket,
// Durable Object queue or D1 tag table is needed. See docs/phase-8/01-launch.md.

export function isSharedCacheEnabled(env: { SHARED_CONTENT_CACHE?: string | undefined }): boolean {
  const value = env.SHARED_CONTENT_CACHE?.trim().toLowerCase();
  return !(value === "off" || value === "0" || value === "false");
}
