export const STAFF_ROLES = ["owner", "manager"] as const;
export type StaffRole = (typeof STAFF_ROLES)[number];

/** Roles allowed into the admin panel. Mirrors public.is_staff() in the database. */
export const ADMIN_ROLES: readonly StaffRole[] = STAFF_ROLES;

export function isStaffRole(value: unknown): value is StaffRole {
  return typeof value === "string" && (STAFF_ROLES as readonly string[]).includes(value);
}

export function canAccessAdmin(role: StaffRole | null): boolean {
  return role !== null && ADMIN_ROLES.includes(role);
}

/** Only the owner can add or remove staff (database policy: staff_roles owner write). */
export function canManageStaff(role: StaffRole | null): boolean {
  return role === "owner";
}

/** Delivery, payment numbers and contact details are the Owner's (database policy: site_settings owner write). */
export function canEditShopSettings(role: StaffRole | null): boolean {
  return role === "owner";
}

/** The audit trail is read by the Owner only (database policy: audit_logs owner read). */
export function canViewAudit(role: StaffRole | null): boolean {
  return role === "owner";
}
