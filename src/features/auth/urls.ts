import { getPublicEnv } from "@/lib/env";

/** Link sent in auth emails. The callback exchanges the code, then opens `next`. */
export function authCallbackUrl(next: string): string {
  const site = getPublicEnv().NEXT_PUBLIC_SITE_URL.replace(/\/+$/, "");
  return `${site}/auth/callback?next=${encodeURIComponent(next)}`;
}
