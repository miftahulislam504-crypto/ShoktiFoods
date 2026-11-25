import { safeNextPath } from "@/lib/safe-redirect";

/** A return path that stays inside the admin panel; anything else becomes /admin. */
export function safeAdminPath(raw: unknown): string {
  const path = safeNextPath(raw, "/admin");
  return path === "/admin" || path.startsWith("/admin/") || path.startsWith("/admin?") ? path : "/admin";
}

/** Adds ?saved=1 or ?error=<key> to an admin path (for plain form actions that redirect back). */
export function withNotice(path: string, notice: { saved?: boolean; error?: string }): string {
  const base = safeAdminPath(path).split("#")[0];
  const [pathname, query = ""] = base.split("?");
  const params = new URLSearchParams(query);
  params.delete("saved");
  params.delete("error");
  if (notice.saved) params.set("saved", "1");
  if (notice.error) params.set("error", notice.error);
  const text = params.toString();
  return text ? `${pathname}?${text}` : pathname;
}
