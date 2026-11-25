export interface ProductLdVariant {
  sku: string;
  label: string;
  priceMinor: number;
  inStock: boolean;
}

export interface ProductLdInput {
  name: string;
  description: string | null;
  url: string;
  images: string[]; // absolute URLs
  brand: string;
  variants: ProductLdVariant[];
}

const decimal = (minor: number) => (minor / 100).toFixed(2);

/**
 * Product structured data from real database values only. There is no rating,
 * review count or price validity date because none exists yet (see plan 8.2).
 */
export function productLd(input: ProductLdInput) {
  const offers = input.variants.map((v) => ({
    "@type": "Offer",
    sku: v.sku,
    name: v.label,
    url: input.url,
    price: decimal(v.priceMinor),
    priceCurrency: "BDT",
    availability: v.inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
  }));
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: input.name,
    ...(input.description ? { description: input.description } : {}),
    ...(input.images.length > 0 ? { image: input.images } : {}),
    brand: { "@type": "Brand", name: input.brand },
    ...(offers.length === 1 ? { sku: offers[0].sku, offers: offers[0] } : { offers }),
  };
}
