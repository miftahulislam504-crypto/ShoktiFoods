import assert from "node:assert/strict";
import { test } from "node:test";
import { AUDIT_ENTITIES, isAuditEntity, summarizeAudit } from "@/features/admin/audit-format";
import { parseStats } from "@/features/admin/dashboard-stats";
import { fromDhakaInput, toDhakaInput } from "@/features/admin/datetime";
import { mapAdminError } from "@/features/admin/errors";
import { safeAdminPath, withNotice } from "@/features/admin/paths";
import { publishChecks } from "@/features/catalog/admin/readiness";
import { buildOrderEmail, type EmailOrder } from "@/features/orders/order-email";
import { canEditShopSettings, canManageStaff, canViewAudit } from "@/lib/auth/roles";

test("database errors map to precise admin messages", () => {
  assert.equal(mapAdminError({ message: "ERR_LAST_OWNER" }), "lastOwner");
  assert.equal(mapAdminError({ message: "ERR_BELOW_RESERVED" }), "belowReserved");
  assert.equal(mapAdminError({ message: "ERR_PAYMENT_TRANSITION" }), "transition");
  assert.equal(mapAdminError({ message: "ERR_REFUND_RULE" }), "refundRule");
  assert.equal(mapAdminError({ message: "ERR_COD_NOT_SHIPPED" }), "codNotShipped");
  assert.equal(mapAdminError({ code: "23505", message: 'duplicate key value violates unique constraint "product_variants_sku_key"' }), "skuTaken");
  assert.equal(mapAdminError({ code: "23505", message: 'duplicate key value violates unique constraint "products_slug_key"' }), "slugTaken");
  assert.equal(mapAdminError({ code: "23505", message: 'duplicate key "staff_roles_pkey"' }), "alreadyStaff");
  assert.equal(mapAdminError({ code: "42501", message: "permission denied for table inventory" }), "forbidden");
  assert.equal(mapAdminError({ code: "23503", message: "violates foreign key" }), "inUse");
  assert.equal(mapAdminError({ message: "something unexpected" }), "generic");
});

test("admin return paths cannot leave the admin panel", () => {
  assert.equal(safeAdminPath("/admin/orders?status=pending"), "/admin/orders?status=pending");
  assert.equal(safeAdminPath("/admin"), "/admin");
  for (const bad of ["/bn", "//evil.com", "https://evil.com", "/administrator", "", null, undefined]) assert.equal(safeAdminPath(bad), "/admin", String(bad));
});

test("withNotice replaces earlier notices and keeps other query values", () => {
  assert.equal(withNotice("/admin/products/1", { saved: true }), "/admin/products/1?saved=1");
  assert.equal(withNotice("/admin/reviews?status=pending&saved=1", { error: "forbidden" }), "/admin/reviews?status=pending&error=forbidden");
  assert.equal(withNotice("/admin/orders", {}), "/admin/orders");
  assert.equal(withNotice("https://evil.com", { saved: true }), "/admin?saved=1");
});

test("dashboard figures tolerate missing or damaged data", () => {
  assert.equal(parseStats(null).totalOrders, 0);
  const stats = parseStats({ total_orders: 12, today_orders: "3", sales_today_minor: 150000, low_stock: -1, pending_reviews: "x" });
  assert.equal(stats.totalOrders, 12);
  assert.equal(stats.todayOrders, 3);
  assert.equal(stats.salesTodayMinor, 150000);
  assert.equal(stats.lowStock, 0);
  assert.equal(stats.pendingReviews, 0);
});

test("audit rows become short readable lines", () => {
  assert.deepEqual(summarizeAudit({ status: { old: "draft", new: "published" } }), ["status: draft -> published"]);
  assert.deepEqual(summarizeAudit({ label: "pure-honey" }), ["label: pure-honey"]);
  assert.deepEqual(summarizeAudit(null), []);
  const many = Object.fromEntries(Array.from({ length: 9 }, (_, i) => [`f${i}`, { old: "a", new: "b" }]));
  assert.equal(summarizeAudit(many).length, 7);
  assert.equal(summarizeAudit(many).at(-1), "+3");
  assert.ok(isAuditEntity("staff_roles") && !isAuditEntity("orders") && AUDIT_ENTITIES.includes("product"));
});

test("banner schedules are typed in Dhaka time and stored as UTC", () => {
  assert.equal(fromDhakaInput("2026-12-01T09:30"), "2026-12-01T03:30:00.000Z");
  assert.equal(toDhakaInput("2026-12-01T03:30:00.000Z"), "2026-12-01T09:30");
  assert.equal(toDhakaInput(fromDhakaInput("2026-06-15T00:00")), "2026-06-15T00:00");
  assert.equal(fromDhakaInput(""), null);
  assert.equal(fromDhakaInput("tomorrow"), null);
  assert.equal(toDhakaInput(null), "");
});

test("publishing needs an active variant; images and both languages are warnings", () => {
  const empty = publishChecks({ activeVariants: 0, images: 0, text: {} });
  assert.deepEqual(empty.blockers, ["noActiveVariant"]);
  assert.deepEqual(empty.warnings, ["noImage", "missingText_bn", "missingText_en"]);
  const ready = publishChecks({ activeVariants: 1, images: 2, text: { summary_bn: "ক", description_bn: "খ", summary_en: "a", description_en: "b" } });
  assert.deepEqual(ready, { blockers: [], warnings: [] });
  assert.deepEqual(publishChecks({ activeVariants: 1, images: 1, text: { summary_bn: "ক", description_bn: "খ", summary_en: "a", description_en: " " } }).warnings, ["missingText_en"]);
});

test("only the Owner edits shop settings, staff and reads the audit log", () => {
  assert.ok(canEditShopSettings("owner") && canViewAudit("owner") && canManageStaff("owner"));
  assert.ok(!canEditShopSettings("manager") && !canViewAudit("manager") && !canManageStaff("manager"));
  assert.ok(!canEditShopSettings(null) && !canViewAudit(null));
});

const order = (over: Partial<EmailOrder> = {}): EmailOrder => ({
  orderNo: "SF-1001", createdAt: "2026-11-23T04:00:00Z", customerName: "Rahim", phone: "01632352550", email: null, place: "Belkuchi, Sirajganj", note: null,
  items: [{ name: "Pure honey", label: "500 g", sku: "HON-500", quantity: 2, lineTotalMinor: 240000 }],
  subtotalMinor: 240000, discountMinor: 0, deliveryMinor: 12000, totalMinor: 252000, method: "bkash", paymentStatus: "pending_verification", transactionId: "ABC123XYZ", walletNumber: "01632352550", ...over,
});

test("the owner e-mail lists the order, totals and payment, with a link to admin", () => {
  const { subject, text } = buildOrderEmail(order(), "https://shoktifoods.com/admin/orders/SF-1001");
  assert.equal(subject, "New order SF-1001 - ৳2,520");
  for (const part of ["Pure honey (500 g, HON-500) x 2", "Delivery: ৳120", "Total: ৳2,520", "Payment: bKash (pending verification)", "Transaction ID: ABC123XYZ", "https://shoktifoods.com/admin/orders/SF-1001"]) {
    assert.ok(text.includes(part), part);
  }
});

test("customer text cannot add lines to the e-mail or to its subject", () => {
  const { subject, text } = buildOrderEmail(order({ customerName: "Rahim\r\nBcc: attacker@example.com", note: "line1\nTotal: ৳1" }), "https://x/y");
  assert.ok(!subject.includes("\n") && !subject.includes("Rahim"));
  assert.ok(!text.split("\n").some((line) => line.startsWith("Bcc:")));
  assert.equal(text.split("\n").filter((line) => line.startsWith("Total:")).length, 1);
});

test("a cash on delivery order has no transaction line, and a discount is shown only when there is one", () => {
  const cod = buildOrderEmail(order({ method: "cod", paymentStatus: "unpaid", transactionId: null, walletNumber: null }), "u").text;
  assert.ok(cod.includes("Payment: Cash on delivery (unpaid)") && !cod.includes("Transaction ID"));
  assert.ok(!cod.includes("Discount"));
  assert.ok(buildOrderEmail(order({ discountMinor: 5000 }), "u").text.includes("Discount: -৳50"));
});
