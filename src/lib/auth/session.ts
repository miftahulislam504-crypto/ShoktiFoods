import "server-only";
import { notFound, redirect } from "next/navigation";
import { defaultLocale } from "@/i18n/locales";
import { createClient } from "@/lib/supabase/server";
import { canAccessAdmin, canManageStaff, isStaffRole, type StaffRole } from "./roles";

export async function getCurrentUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser(); // verified with the auth server, not just the cookie
  return user;
}

export async function getStaffRole(userId: string): Promise<StaffRole | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("staff_roles")
    .select("role")
    .eq("user_id", userId)
    .maybeSingle();
  return isStaffRole(data?.role) ? data.role : null;
}

/**
 * Gate for the admin panel. Signed-out visitors go to sign-in; signed-in users
 * without a staff role get a 404 so the panel's existence is not revealed.
 * This is a convenience check: the database policies (RLS) are the real
 * protection, and every admin Server Action must call this again.
 */
export async function requireStaff() {
  const user = await getCurrentUser();
  if (!user) redirect(`/${defaultLocale}/auth/sign-in?next=/admin`);
  const role = await getStaffRole(user.id);
  if (!canAccessAdmin(role)) notFound();
  return { user, role: role as StaffRole };
}

/** Same as requireStaff, for pages and actions only the Owner may use. Others get a 404. */
export async function requireOwner() {
  const staff = await requireStaff();
  if (!canManageStaff(staff.role)) notFound();
  return staff;
}
