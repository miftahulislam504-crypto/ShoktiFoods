// Pure: who may start a run. The scheduler sends "Authorization: Bearer <secret>".
import { sha256Hex } from "@/lib/rate-limit/policy";

const MIN_SECRET_LENGTH = 24;

/** Constant-time comparison of two hashes, so the time taken never hints at how much matched. */
function sameHash(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

/** A missing or short secret locks the route for everybody: it never falls back to "open". */
export async function isAuthorized(header: string | null, secret: string | undefined): Promise<boolean> {
  if (!secret || secret.length < MIN_SECRET_LENGTH || !header) return false;
  const match = /^Bearer\s+(\S+)$/i.exec(header.trim());
  if (!match) return false;
  return sameHash(await sha256Hex(match[1]), await sha256Hex(secret));
}
