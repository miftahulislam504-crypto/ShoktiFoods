// Content Security Policy for every page. Pure function, so it can be tested.
//
// Scripts keep 'unsafe-inline' because Next.js writes small inline scripts to
// start the page; a nonce-based policy would remove it but forces every page
// to render per request and needs a browser check first. Even so, this policy
// blocks framing, plugins, base-tag tricks, form posts to other sites and any
// connection or image from a host that is not listed.
//
// Cloudflare Web Analytics (cookie-free) is allowed so it can be switched on
// later without a code change.

export interface CspOptions {
  /** NEXT_PUBLIC_SUPABASE_URL: images are served from its Storage and the browser may call it. */
  supabaseUrl?: string | null;
  development?: boolean;
}

function originOf(url: string | null | undefined): string | null {
  if (!url) return null;
  try {
    return new URL(url).origin;
  } catch {
    return null;
  }
}

export function buildCsp({ supabaseUrl, development = false }: CspOptions = {}): string {
  const supabase = originOf(supabaseUrl);
  const analyticsScript = "https://static.cloudflareinsights.com";
  const analyticsConnect = "https://cloudflareinsights.com";

  const directives: Record<string, string[]> = {
    "default-src": ["'self'"],
    "script-src": ["'self'", "'unsafe-inline'", analyticsScript, ...(development ? ["'unsafe-eval'"] : [])],
    "style-src": ["'self'", "'unsafe-inline'"],
    "img-src": ["'self'", "data:", "blob:", ...(supabase ? [supabase] : [])],
    "font-src": ["'self'", "data:"],
    "connect-src": ["'self'", analyticsConnect, ...(supabase ? [supabase] : []), ...(development ? ["ws:", "wss:"] : [])],
    "object-src": ["'none'"],
    "base-uri": ["'self'"],
    "form-action": ["'self'"],
    "frame-ancestors": ["'none'"],
    "frame-src": ["'none'"],
  };
  const parts = Object.entries(directives).map(([name, values]) => `${name} ${values.join(" ")}`);
  if (!development) parts.push("upgrade-insecure-requests");
  return parts.join("; ");
}

/** Header name: report-only while CSP_REPORT_ONLY is "1" or "true", so a mistake can be switched off without a deploy. */
export function cspHeaderName(reportOnly: string | undefined): "Content-Security-Policy" | "Content-Security-Policy-Report-Only" {
  return reportOnly === "1" || reportOnly === "true" ? "Content-Security-Policy-Report-Only" : "Content-Security-Policy";
}
