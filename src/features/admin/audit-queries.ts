import "server-only";
import { createClient } from "@/lib/supabase/server";

export const AUDIT_PAGE_SIZE = 50;

export interface AuditRow {
  id: number;
  at: string;
  actor: string | null;
  action: string;
  entity: string;
  entityId: string | null;
  details: unknown;
}

/** The audit trail, newest first. Only the Owner can read it (database policy). */
export async function listAudit(entity: string | null, page: number): Promise<{ rows: AuditRow[]; total: number }> {
  const supabase = await createClient();
  let query = supabase.from("audit_logs").select("id, actor_id, action, entity, entity_id, details, created_at", { count: "exact" });
  if (entity) query = query.eq("entity", entity);
  const from = (page - 1) * AUDIT_PAGE_SIZE;
  const { data, count, error } = await query.order("id", { ascending: false }).range(from, from + AUDIT_PAGE_SIZE - 1);
  if (error) throw new Error(`Could not load the audit log: ${error.message}`);

  const raw = (data ?? []) as { id: number; actor_id: string | null; action: string; entity: string; entity_id: string | null; details: unknown; created_at: string }[];
  const ids = [...new Set(raw.flatMap((r) => (r.actor_id ? [r.actor_id] : [])))];
  const names = new Map<string, string>();
  if (ids.length > 0) {
    const { data: profiles } = await supabase.from("profiles").select("id, full_name").in("id", ids);
    for (const p of (profiles ?? []) as { id: string; full_name: string | null }[]) names.set(p.id, p.full_name ?? p.id.slice(0, 8));
  }
  return {
    rows: raw.map((r) => ({ id: r.id, at: r.created_at, actor: r.actor_id ? (names.get(r.actor_id) ?? r.actor_id.slice(0, 8)) : null, action: r.action, entity: r.entity, entityId: r.entity_id, details: r.details })),
    total: count ?? raw.length,
  };
}
