/**
 * How the shop's name is written everywhere a search engine can read it: the page title, og:site_name,
 * the WebSite and Organization data, product brand. Google compares these, so they must match.
 * The messages in src/messages meta.siteName and home.srHeading hold the same text (tests/site-identity.test.ts checks it).
 */
export const BRAND_NAME = "Shokti Foods";

/** Other spellings people use. Listed in the WebSite data so Google can recognise the shop under any of them. */
export const BRAND_ALTERNATE_NAMES = ["ShoktiFoods"];
