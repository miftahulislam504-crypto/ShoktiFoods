// Pure: turns database rows into the small JSON the AI reads. Only text that
// exists is included, so the AI never sees (and never has to guess) blanks.
import { isBlank, type Entity } from "./fields";

type Rec = Record<string, unknown>;

/** { bn, en } with only the languages that have text; undefined when both are empty. */
export function pair(row: Rec, name: string): { bn?: string; en?: string } | undefined {
  const out: { bn?: string; en?: string } = {};
  if (!isBlank(row[`${name}_bn`])) out.bn = String(row[`${name}_bn`]).trim();
  if (!isBlank(row[`${name}_en`])) out.en = String(row[`${name}_en`]).trim();
  return out.bn || out.en ? out : undefined;
}

const PRODUCT_TEXT = ["name", "summary", "description", "origin", "ingredients", "storage", "seo_title", "seo_description"];
const CATEGORY_TEXT = ["name", "description", "seo_title", "seo_description"];

export interface ProductExtras {
  category: Rec | null;
  variants: Rec[];
  attributes: Rec[];
}

export function buildFacts(entity: Entity, row: Rec, extras?: ProductExtras): Rec {
  const facts: Rec = { type: entity };
  for (const name of entity === "product" ? PRODUCT_TEXT : CATEGORY_TEXT) {
    const value = pair(row, name);
    if (value) facts[name] = value;
  }
  if (entity !== "product" || !extras) return facts;

  const category = extras.category ? pair(extras.category, "name") : undefined;
  if (category) facts.category = category;
  const sizes = extras.variants.flatMap((v) => {
    const label = pair(v, "label");
    return label ? [{ label, weight_grams: v.weight_grams ?? undefined }] : [];
  });
  if (sizes.length > 0) facts.sizes = sizes;
  const details = extras.attributes.flatMap((a) => {
    const label = pair(a, "label");
    const value = pair(a, "value");
    return label && value ? [{ label, value }] : [];
  });
  if (details.length > 0) facts.details = details;
  return facts;
}
