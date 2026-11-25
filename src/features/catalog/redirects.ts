import "server-only";
import { permanentRedirect } from "next/navigation";
import type { Locale } from "@/i18n/locales";
import { createPublicClient } from "@/lib/supabase/public";
import { isValidSlug } from "@/lib/seo/urls";

export type RedirectKind = "product" | "category" | "page";

const BASE_PATH: Record<RedirectKind, string> = { product: "/products", category: "/categories", page: "/pages" };

/** The current slug of a published item that used to live at `slug`, or null. Drafts are never revealed. */
export async function resolveSlugRedirect(kind: RedirectKind, slug: string): Promise<string | null> {
  const { data, error } = await createPublicClient().rpc("resolve_slug_redirect", { p_kind: kind, p_slug: slug });
  if (error) {
    console.error("resolve_slug_redirect failed", error.message);
    return null;
  }
  return typeof data === "string" && isValidSlug(data) && data !== slug ? data : null;
}

/**
 * Call when a slug matched nothing: if the item was renamed, sends the visitor
 * to the new address with a permanent redirect (Next answers 308, which search
 * engines treat like a 301). Returns normally when there is no redirect, so the
 * caller can go on to notFound().
 */
export async function redirectIfRenamed(kind: RedirectKind, slug: string, locale: Locale): Promise<void> {
  const next = await resolveSlugRedirect(kind, slug);
  if (next) permanentRedirect(`/${locale}${BASE_PATH[kind]}/${next}`);
}
