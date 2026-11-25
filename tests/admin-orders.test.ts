import assert from "node:assert/strict";
import { test } from "node:test";
import { cleanSearch, dayAfter, dhakaDayStart, filterQuery, parseDate, parseOrderFilters } from "@/features/orders/admin-filters";
import { csvCell, orderCsvRow, ORDER_CSV_HEADER, takaPlain, toCsv, type ExportOrder } from "@/features/orders/export-csv";

test("cleanSearch removes characters that mean something in a PostgREST filter", () => {
  assert.equal(cleanSearch("a,b(c)d%e*f\\g\"h'i:j;k"), "a b c d e f g h i j k");
  assert.equal(cleanSearch("  SF-1001  "), "SF-1001");
  assert.equal(cleanSearch("০১৬৩২"), "01632");
  assert.equal(cleanSearch("x".repeat(100)).length, 40);
});

test("parseDate accepts only real calendar dates", () => {
  assert.equal(parseDate("2026-11-23"), "2026-11-23");
  for (const bad of ["", "2026-13-01", "2026-02-30", "23-11-2026", "2026-1-1", "x"]) assert.equal(parseDate(bad), null, bad);
});

test("day boundaries are in Bangladesh time", () => {
  assert.equal(dhakaDayStart("2026-11-23"), "2026-11-23T00:00:00+06:00");
  assert.equal(dayAfter("2026-11-30"), "2026-12-01");
  assert.equal(dayAfter("2026-12-31"), "2027-01-01");
  assert.equal(new Date(dhakaDayStart("2026-11-23")).toISOString(), "2026-11-22T18:00:00.000Z");
});

test("parseOrderFilters keeps valid values and drops invalid ones", () => {
  const f = parseOrderFilters({ q: " rahim ", status: "pending", payment: "paid", method: "bkash", from: "2026-11-01", to: "2026-11-30", page: "3" });
  assert.deepEqual(f, { q: "rahim", status: "pending", payment: "paid", method: "bkash", from: "2026-11-01", to: "2026-11-30", page: 3 });
  const bad = parseOrderFilters({ status: "nope", payment: "x", method: "card", from: "bad", page: "-4" });
  assert.deepEqual(bad, { q: "", status: null, payment: null, method: null, from: null, to: null, page: 1 });
  assert.equal(parseOrderFilters({ status: ["shipped", "pending"] }).status, "shipped");
});

test("filterQuery leaves out empty filters and adds extras", () => {
  const f = parseOrderFilters({ status: "pending", q: "SF 10" });
  assert.equal(filterQuery(f), "q=SF+10&status=pending");
  assert.equal(filterQuery(parseOrderFilters({})), "");
  assert.equal(filterQuery(f, { page: "2" }), "q=SF+10&status=pending&page=2");
});

test("csvCell quotes special characters and defuses spreadsheet formulas", () => {
  assert.equal(csvCell("plain"), "plain");
  assert.equal(csvCell(null), "");
  assert.equal(csvCell(12), "12");
  assert.equal(csvCell("a,b"), "\"a,b\"");
  assert.equal(csvCell("say \"hi\""), "\"say \"\"hi\"\"\"");
  assert.equal(csvCell("line1\nline2"), "\"line1\nline2\"");
  for (const attack of ["=1+1", "+1", "-1", "@SUM(A1)", "\tcmd", "\rcmd"]) assert.ok(csvCell(attack).startsWith("'") || csvCell(attack).startsWith("\"'"), attack);
});

test("toCsv starts with a BOM and ends each row with CRLF", () => {
  const csv = toCsv([["a", "b"], ["1", "2"]]);
  assert.ok(csv.startsWith("\uFEFF"));
  assert.equal(csv, "\uFEFFa,b\r\n1,2\r\n");
});

test("order rows line up with the header and show taka with two decimals", () => {
  const order: ExportOrder = {
    orderNo: "SF-1001", createdAt: "2026-11-23T04:00:00Z", status: "pending", paymentMethod: "bkash", paymentStatus: "pending_verification",
    transactionId: "ABC123XYZ", name: "Rahim", phone: "01632352550", district: "Sirajganj", area: null, address: "Belkuchi", items: "HON-500 Honey 500 g x2",
    subtotalMinor: 240000, discountMinor: 0, deliveryMinor: 12000, totalMinor: 252000,
  };
  const row = orderCsvRow(order, () => "23 Nov 2026");
  assert.equal(row.length, ORDER_CSV_HEADER.length);
  assert.equal(row[ORDER_CSV_HEADER.indexOf("Total")], "2520.00");
  assert.equal(takaPlain(5), "0.05");
});
