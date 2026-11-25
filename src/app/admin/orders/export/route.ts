import { parseOrderFilters } from "@/features/orders/admin-filters";
import { exportOrders } from "@/features/orders/admin-export";
import { ORDER_CSV_HEADER, orderCsvRow, toCsv } from "@/features/orders/export-csv";
import { canAccessAdmin } from "@/lib/auth/roles";
import { getCurrentUser, getStaffRole } from "@/lib/auth/session";
import { formatDateTime } from "@/lib/format";

/** CSV of the orders matching the list filters. Staff only; the same checks as the admin pages. */
export async function GET(request: Request) {
  const user = await getCurrentUser();
  if (!user) return new Response("Sign in required", { status: 401 });
  if (!canAccessAdmin(await getStaffRole(user.id))) return new Response("Not found", { status: 404 });

  const filters = parseOrderFilters(Object.fromEntries(new URL(request.url).searchParams));
  const rows = await exportOrders(filters);
  const csv = toCsv([ORDER_CSV_HEADER, ...rows.map((o) => orderCsvRow(o, (iso) => formatDateTime(iso, "en")))]);
  const day = new Date().toISOString().slice(0, 10);
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="orders-${day}.csv"`,
      "Cache-Control": "private, no-store",
    },
  });
}
