import "server-only";
import { requireOwner, requireStaff } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";

/** Every admin Server Action starts here: checks the role again, then gives a client that runs as the staff member (RLS applies). */
export async function staffContext() {
  const staff = await requireStaff();
  return { ...staff, supabase: await createClient() };
}

export async function ownerContext() {
  const staff = await requireOwner();
  return { ...staff, supabase: await createClient() };
}
