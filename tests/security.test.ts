import assert from "node:assert/strict";
import { test } from "node:test";
import { canAccessAdmin, canManageStaff, isStaffRole } from "@/lib/auth/roles";
import { safeNextPath } from "@/lib/safe-redirect";

test("safeNextPath allows same-site relative paths", () => {
  assert.equal(safeNextPath("/bn/auth/reset-password"), "/bn/auth/reset-password");
  assert.equal(safeNextPath("/admin"), "/admin");
});

test("safeNextPath blocks open-redirect attempts", () => {
  for (const bad of [
    "//evil.com", "https://evil.com", "http://evil.com/x", "/\\evil.com", "\\evil.com",
    "javascript:alert(1)", "/bn\r\nSet-Cookie: a=b", "evil.com", "", null, undefined, 42, "/" + "a".repeat(300),
  ]) {
    assert.equal(safeNextPath(bad), "/en", `should reject: ${String(bad)}`);
  }
});

test("safeNextPath uses the given fallback", () => {
  assert.equal(safeNextPath("//evil.com", "/en"), "/en");
});

test("only owner and manager reach the admin panel", () => {
  assert.ok(canAccessAdmin("owner") && canAccessAdmin("manager"));
  assert.ok(!canAccessAdmin(null));
  assert.ok(!isStaffRole("customer") && !isStaffRole("admin") && !isStaffRole(undefined));
});

test("only the owner manages staff", () => {
  assert.ok(canManageStaff("owner"));
  assert.ok(!canManageStaff("manager") && !canManageStaff(null));
});
