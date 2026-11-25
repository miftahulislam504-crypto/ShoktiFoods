// Turns the details column of an audit row into short readable lines. Pure, so it is unit tested.
export const AUDIT_ENTITIES = ["product", "variant", "category", "page", "banner", "setting", "payment", "review", "staff_roles"] as const;
export const isAuditEntity = (v: unknown): v is (typeof AUDIT_ENTITIES)[number] => typeof v === "string" && (AUDIT_ENTITIES as readonly string[]).includes(v);

const clean = (value: unknown): string => {
  const text = typeof value === "string" ? value : JSON.stringify(value);
  return (text ?? "").replace(/^"|"$/g, "").replace(/\s+/g, " ").slice(0, 80);
};

/** "field: old -> new" for an update, "field: value" for other details. At most `max` lines; a final "+N more" line when cut. */
export function summarizeAudit(details: unknown, max = 6): string[] {
  if (!details || typeof details !== "object") return [];
  const entries = Object.entries(details as Record<string, unknown>);
  const lines = entries.map(([key, value]) => {
    if (value && typeof value === "object" && "new" in value) {
      const change = value as { old?: unknown; new?: unknown };
      return `${key}: ${clean(change.old)} -> ${clean(change.new)}`;
    }
    return `${key}: ${clean(value)}`;
  });
  return lines.length > max ? [...lines.slice(0, max), `+${lines.length - max}`] : lines;
}
