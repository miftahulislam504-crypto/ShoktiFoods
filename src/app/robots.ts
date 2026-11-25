import type { MetadataRoute } from "next";
import { getPublicEnv } from "@/lib/env";
import { robotsRules } from "@/lib/seo/robots-rules";

export default function robots(): MetadataRoute.Robots {
  return robotsRules(getPublicEnv().NEXT_PUBLIC_SITE_URL);
}
