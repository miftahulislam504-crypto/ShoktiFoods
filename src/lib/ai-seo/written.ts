// Pure: which fields still hold text the AI wrote. A field stops being listed the
// moment a person edits it, because its text no longer equals what the AI saved.

export interface LogRow {
  field: string;
  value: string;
}

const LABEL_KEYS: Record<string, string> = {
  summary: "summary",
  description: "description",
  origin: "origin",
  ingredients: "ingredients",
  storage: "storage",
  seo_title: "seoTitle",
  seo_description: "seoDescription",
  search_keywords: "searchKeywords",
};

/** `log` is newest first. Only the latest AI text per field counts. */
export function stillAiWritten(log: LogRow[], row: Record<string, unknown>): string[] {
  const seen = new Set<string>();
  const fields: string[] = [];
  for (const entry of log) {
    if (seen.has(entry.field)) continue;
    seen.add(entry.field);
    const current = row[entry.field];
    if (typeof current === "string" && current.trim() === entry.value.trim()) fields.push(entry.field);
  }
  return fields;
}

/** "seo_title_bn" -> the admin.products message key "seoTitle" and the tag "BN". Unknown fields give null. */
export function describeField(field: string): { labelKey: string; lang: "BN" | "EN" | null } | null {
  const match = /^(.*?)(?:_(bn|en))?$/.exec(field);
  const labelKey = match ? LABEL_KEYS[match[1]] : undefined;
  if (!match || !labelKey) return null;
  return { labelKey, lang: match[2] ? (match[2].toUpperCase() as "BN" | "EN") : null };
}
