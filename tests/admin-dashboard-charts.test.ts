import assert from "node:assert/strict";
import { test } from "node:test";
import { dailySales, dhakaDay, niceCeil, topProducts } from "@/features/admin/dashboard-charts";

test("a moment belongs to the Bangladesh day, not the UTC day", () => {
  assert.equal(dhakaDay("2026-12-08T19:30:00Z"), "2026-12-09"); // 01:30 in Dhaka
  assert.equal(dhakaDay("2026-12-08T17:59:00Z"), "2026-12-08");
});

test("daily sales fill every day, skip cancelled and returned orders, and ignore days outside the window", () => {
  const rows = [
    { status: "delivered", totalMinor: 50_000, createdAt: "2026-12-09T04:00:00Z" },
    { status: "pending", totalMinor: 20_000, createdAt: "2026-12-08T19:30:00Z" }, // Dec 9 in Dhaka
    { status: "cancelled", totalMinor: 99_000, createdAt: "2026-12-09T05:00:00Z" },
    { status: "returned", totalMinor: 99_000, createdAt: "2026-12-09T06:00:00Z" },
    { status: "confirmed", totalMinor: 10_000, createdAt: "2026-12-01T05:00:00Z" },
    { status: "confirmed", totalMinor: 77_000, createdAt: "2026-11-01T05:00:00Z" }, // too old
  ];
  const days = dailySales(rows, "2026-12-09", 14);
  assert.equal(days.length, 14);
  assert.equal(days[0].day, "2026-11-26");
  assert.equal(days[13].day, "2026-12-09");
  assert.deepEqual([days[13].totalMinor, days[13].orders], [70_000, 2]);
  assert.equal(days.find((d) => d.day === "2026-12-01")?.totalMinor, 10_000);
  assert.equal(days.reduce((sum, d) => sum + d.totalMinor, 0), 80_000);
  assert.equal(days.find((d) => d.day === "2026-12-05")?.orders, 0);
});

test("the chart window crosses a month and a year end correctly", () => {
  const days = dailySales([], "2027-01-03", 7);
  assert.deepEqual(days.map((d) => d.day), ["2026-12-28", "2026-12-29", "2026-12-30", "2026-12-31", "2027-01-01", "2027-01-02", "2027-01-03"]);
});

test("top products group variants, rank by money and keep the best five", () => {
  const item = (nameEn: string, quantity: number, lineTotalMinor: number) => ({ nameEn, nameBn: `${nameEn} bn`, quantity, lineTotalMinor });
  const top = topProducts([item("Honey", 2, 90_000), item("Dates", 1, 50_000), item("Honey", 1, 45_000), item("Ghee", 3, 120_000), item("A", 1, 1), item("B", 1, 2), item("C", 1, 3)]);
  assert.deepEqual(top.map((p) => p.nameEn), ["Honey", "Ghee", "Dates", "C", "B"]);
  assert.deepEqual([top[0].quantity, top[0].totalMinor], [3, 135_000]);
  assert.equal(top[0].nameBn, "Honey bn");
});

test("the chart scale rounds up to a round number and never collapses on an empty chart", () => {
  assert.equal(niceCeil(0), 100_000);
  assert.equal(niceCeil(-5), 100_000);
  assert.equal(niceCeil(452_700), 500_000);
  assert.equal(niceCeil(120_000), 200_000);
  assert.equal(niceCeil(500_000), 500_000);
  assert.equal(niceCeil(500_001), 1_000_000);
  assert.equal(niceCeil(1), 1);
});
