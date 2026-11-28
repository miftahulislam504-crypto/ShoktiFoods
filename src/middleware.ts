import { NextResponse, type NextRequest } from "next/server";
import createIntlMiddleware from "next-intl/middleware";
import { routing } from "@/i18n/routing";
import { LOCALE_COOKIE } from "@/i18n/locales";
import { allowsFraming, buildCsp, cspHeaderName } from "@/lib/csp";
import { isLocaleFreePath, resolveRootLocale } from "@/lib/locale-routing";
import { updateSession } from "@/lib/supabase/session";

const intl = createIntlMiddleware(routing);

async function route(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (isLocaleFreePath(pathname)) {
    return updateSession(request, NextResponse.next({ request }));
  }

  if (pathname === "/") {
    const locale = resolveRootLocale(request.cookies.get(LOCALE_COOKIE)?.value);
    return updateSession(request, NextResponse.redirect(new URL(`/${locale}`, request.url)));
  }

  return updateSession(request, intl(request));
}

export default async function middleware(request: NextRequest) {
  const response = await route(request);
  const frameAncestors = process.env.ALLOWED_FRAME_ANCESTORS;
  response.headers.set(
    cspHeaderName(process.env.CSP_REPORT_ONLY),
    buildCsp({ supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL, development: process.env.NODE_ENV !== "production", frameAncestors }),
  );
  // X-Frame-Options cannot name allowed sites, so it is sent only while nobody is allowed to embed the store.
  if (!allowsFraming(frameAncestors)) response.headers.set("X-Frame-Options", "DENY");
  return response;
}

export const config = {
  // Everything except API routes, Next internals and files with an extension.
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"],
};
