/**
 * The ShoktiFoods logo is the one image that lives in the code base (public/brand): a small 600 px WebP file (about 28 KB),
 * so the header never waits for the database or for image resizing. Every other image still comes from Supabase Storage.
 * To change the logo, replace the file and keep the width and height below in step with it.
 */
export const BRAND_LOGO = {
  src: "/brand/shoktifoods-logo.webp",
  width: 600,
  height: 302,
  alt: "Shokti Foods",
} as const;
