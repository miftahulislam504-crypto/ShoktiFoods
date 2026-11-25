import { serializeJsonLd } from "@/lib/seo/json-ld";

/** Structured data for search engines. The text is escaped by serializeJsonLd so it cannot close the script tag. */
export function JsonLd({ data }: { data: unknown }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }} />;
}
