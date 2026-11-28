import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

// Images are served from Supabase Storage (public "media" bucket).
function storagePattern() {
  const raw = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!raw) return [];
  const url = new URL(raw);
  return [
    {
      protocol: url.protocol.replace(":", "") as "http" | "https",
      hostname: url.hostname,
      port: url.port,
      pathname: "/storage/v1/object/public/**",
    },
  ];
}

// X-Frame-Options is set in src/middleware.ts, together with the CSP frame-ancestors rule (see ALLOWED_FRAME_ANCESTORS).
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

// HSTS only in production: it tells browsers to use HTTPS for this host.
if (process.env.NODE_ENV === "production") {
  securityHeaders.push({ key: "Strict-Transport-Security", value: "max-age=15552000" });
}

const nextConfig: NextConfig = {
  // Admin image uploads go through Server Actions. The default limit is 1 MB;
  // uploads are capped at 4 MB in code (src/features/media/validate.ts).
  experimental: { serverActions: { bodySizeLimit: "5mb" } },
  images: {
    remotePatterns: storagePattern(),
  },
  async headers() {
    return [{ source: "/(.*)", headers: securityHeaders }];
  },
};

export default withNextIntl(nextConfig);
