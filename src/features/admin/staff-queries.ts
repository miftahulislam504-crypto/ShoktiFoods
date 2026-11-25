import "server-only";
import { isStaffRole, type StaffRole } from "@/lib/auth/roles";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

export interface StaffMember {
  userId: string;
  role: StaffRole;
  email: string | null;
  name: string | null;
  since: string;
}

/** Everyone with a role. Only the Owner can read this (database policy); e-mails come from the auth service. */
export async function listStaff(): Promise<StaffMember[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("staff_roles").select("user_id, role, created_at").order("created_at");
  if (error) throw new Error(`Could not load staff: ${error.message}`);
  const rows = ((data ?? []) as { user_id: string; role: string; created_at: string }[]).filter((r) => isStaffRole(r.role));

  const { data: profiles } = await supabase.from("profiles").select("id, full_name").in("id", rows.map((r) => r.user_id));
  const names = new Map(((profiles ?? []) as { id: string; full_name: string | null }[]).map((p) => [p.id, p.full_name]));
  const admin = createAdminClient();
  const emails = await Promise.all(rows.map(async (r) => (await admin.auth.admin.getUserById(r.user_id)).data.user?.email ?? null));

  return rows.map((r, i) => ({ userId: r.user_id, role: r.role as StaffRole, email: emails[i], name: names.get(r.user_id) ?? null, since: r.created_at }));
}
