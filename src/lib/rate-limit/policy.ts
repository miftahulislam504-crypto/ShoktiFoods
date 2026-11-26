// Pure rules for rate limiting (no framework imports, so tests can run them).
// Limits are per window. IP limits are generous on purpose: many phones on a
// mobile network share one public address.

export interface Limit {
  limit: number;
  windowSeconds: number;
}

export const RATE_POLICIES = {
  checkout: { ip: { limit: 10, windowSeconds: 600 }, id: { limit: 5, windowSeconds: 600 } },
  signIn: { ip: { limit: 30, windowSeconds: 900 }, id: { limit: 5, windowSeconds: 900 } },
  signUp: { ip: { limit: 10, windowSeconds: 3600 } },
  // id = the order number: five wrong phone numbers per order per window, however many addresses are used.
  trackOrder: { ip: { limit: 30, windowSeconds: 900 }, id: { limit: 5, windowSeconds: 900 } },
  forgotPassword: { ip: { limit: 10, windowSeconds: 3600 }, id: { limit: 3, windowSeconds: 3600 } },
} as const satisfies Record<string, { ip: Limit; id?: Limit }>;

export type RateAction = keyof typeof RATE_POLICIES;

/** Real client address: Cloudflare's header first, then the first hop of x-forwarded-for, then x-real-ip. */
export function clientIp(headers: { get(name: string): string | null }): string | null {
  const candidates = [
    headers.get("cf-connecting-ip"),
    headers.get("x-forwarded-for")?.split(",")[0],
    headers.get("x-real-ip"),
  ];
  for (const value of candidates) {
    const ip = value?.trim();
    if (ip && ip.length <= 64 && /^[0-9a-fA-F:.]+$/.test(ip)) return ip.toLowerCase();
  }
  return null;
}

/** SHA-256 as hex. Addresses, phone numbers and e-mails are stored only as hashes. */
export async function sha256Hex(value: string): Promise<string> {
  const bytes = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export interface Bucket extends Limit {
  bucket: string;
}

/**
 * The counters one attempt touches. `ip` and `id` may be missing (no address
 * known, no identity given): those counters are skipped rather than shared by
 * everyone.
 */
export async function rateBuckets(action: RateAction, who: { ip: string | null; id: string | null }): Promise<Bucket[]> {
  const policy: { ip: Limit; id?: Limit } = RATE_POLICIES[action];
  const buckets: Bucket[] = [];
  if (who.ip) buckets.push({ ...policy.ip, bucket: `${action}:ip:${(await sha256Hex(who.ip)).slice(0, 32)}` });
  const id = who.id?.trim().toLowerCase();
  if (id && policy.id) buckets.push({ ...policy.id, bucket: `${action}:id:${(await sha256Hex(id)).slice(0, 32)}` });
  return buckets;
}
