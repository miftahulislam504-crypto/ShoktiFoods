// Pure rules (no framework imports, so tests can run them): which blanks the AI
// may fill, and how. Text a person wrote is never part of a task.

export type Entity = "product" | "category";
export type Lang = "bn" | "en";
/** translate: only from the same field in the other language. write: from the facts of the item. */
export type Mode = "translate" | "write";

export interface Task {
  /** Database column, for example "description_bn" or "search_keywords". */
  key: string;
  mode: Mode;
  /** null for search_keywords, which has no language. */
  lang: Lang | null;
  max: number;
  multiline: boolean;
  /** The text to translate (translate tasks only). */
  from?: string;
}

interface Spec {
  name: string;
  max: number;
  mode: Mode;
  multiline: boolean;
}

// Limits are the ones the admin forms already enforce (features/catalog/admin/schemas.ts).
const SEO: Spec[] = [
  { name: "seo_title", max: 70, mode: "write", multiline: false },
  { name: "seo_description", max: 170, mode: "write", multiline: false },
];

export const SPECS: Record<Entity, Spec[]> = {
  product: [
    { name: "summary", max: 300, mode: "translate", multiline: false },
    { name: "description", max: 5000, mode: "translate", multiline: true },
    { name: "origin", max: 300, mode: "translate", multiline: false },
    { name: "ingredients", max: 1000, mode: "translate", multiline: true },
    { name: "storage", max: 500, mode: "translate", multiline: true },
    ...SEO,
  ],
  category: [{ name: "description", max: 600, mode: "translate", multiline: true }, ...SEO],
};

export const LANGS: readonly Lang[] = ["bn", "en"];
export const SEARCH_KEYWORDS_MAX = 400;

export const isBlank = (value: unknown): boolean => typeof value !== "string" || value.trim() === "";

/** What is still empty and may be filled. An empty list means there is nothing to do. */
export function findTasks(entity: Entity, row: Record<string, unknown>): Task[] {
  const tasks: Task[] = [];
  for (const spec of SPECS[entity]) {
    for (const lang of LANGS) {
      if (!isBlank(row[`${spec.name}_${lang}`])) continue;
      const other = row[`${spec.name}_${lang === "bn" ? "en" : "bn"}`];
      const base = { key: `${spec.name}_${lang}`, mode: spec.mode, lang, max: spec.max, multiline: spec.multiline };
      if (spec.mode === "write") tasks.push(base);
      // Nothing to translate when both languages are empty: the AI never invents a description.
      else if (!isBlank(other)) tasks.push({ ...base, from: String(other).trim() });
    }
  }
  if (entity === "product" && isBlank(row.search_keywords)) {
    tasks.push({ key: "search_keywords", mode: "write", lang: null, max: SEARCH_KEYWORDS_MAX, multiline: false });
  }
  return tasks;
}
