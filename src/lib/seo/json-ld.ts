/** Serialises structured data for a <script type="application/ld+json"> tag. "<" is escaped so content can never close the tag. */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data)
    .replace(/</g, "\\u003c")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}

export interface Crumb {
  name: string;
  url: string; // absolute URL
}

export function breadcrumbLd(crumbs: Crumb[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: crumb.name,
      item: crumb.url,
    })),
  };
}

export function websiteLd(input: { name: string; alternateName?: string[]; url: string; searchUrlTemplate: string; language: string }) {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: input.name,
    ...(input.alternateName?.length ? { alternateName: input.alternateName } : {}),
    url: input.url,
    inLanguage: input.language,
    potentialAction: {
      "@type": "SearchAction",
      target: { "@type": "EntryPoint", urlTemplate: input.searchUrlTemplate },
      "query-input": "required name=search_term_string",
    },
  };
}

export interface OrganizationInput {
  name: string;
  alternateName?: string[];
  url: string;
  logoUrl: string | null;
  telephone: string | null; // E.164
  address: string | null;
  sameAs: string[];
}

export function organizationLd(input: OrganizationInput) {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: input.name,
    ...(input.alternateName?.length ? { alternateName: input.alternateName } : {}),
    url: input.url,
    ...(input.logoUrl ? { logo: input.logoUrl } : {}),
    ...(input.telephone
      ? { contactPoint: { "@type": "ContactPoint", telephone: input.telephone, contactType: "customer service" } }
      : {}),
    ...(input.address
      ? { address: { "@type": "PostalAddress", streetAddress: input.address, addressCountry: "BD" } }
      : {}),
    ...(input.sameAs.length > 0 ? { sameAs: input.sameAs } : {}),
  };
}
