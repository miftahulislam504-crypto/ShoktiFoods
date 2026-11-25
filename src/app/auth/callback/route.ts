import { NextResponse, type NextRequest } from "next/server";
import { defaultLocale, isLocale } from "@/i18n/locales";
import { safeNextPath } from "@/lib/safe-redirect";
import { createClient } from "@/lib/supabase/server";

/**
 * Landing point for links in Supabase emails (confirm account, reset password).
 * Exchanges the one-time code for a session, then opens `next`.
 * `next` is validated so this can never become an open redirect.
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const next = safeNextPath(searchParams.get("next"));
  const code = searchParams.get("code");

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL(next, origin));
  }

  const first = next.split("/")[1];
  const locale = isLocale(first) ? first : defaultLocale;
  return NextResponse.redirect(new URL(`/${locale}/auth/sign-in?error=link`, origin));
}
