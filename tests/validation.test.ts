// Needs `npm install` (zod). Not runnable without dependencies.
import assert from "node:assert/strict";
import { test } from "node:test";
import { forgotSchema, resetSchema, signInSchema, signUpSchema } from "@/features/auth/schemas";
import { fieldErrorsFrom } from "@/features/auth/state";

test("sign-up accepts a valid form and normalises the email", () => {
  const result = signUpSchema.safeParse({ fullName: " রহিম ", email: " Rahim@Example.COM ", password: "secret123" });
  assert.ok(result.success);
  if (result.success) assert.equal(result.data.email, "rahim@example.com");
});

test("sign-up rejects weak and short passwords with translation keys", () => {
  const short = signUpSchema.safeParse({ fullName: "Rahim", email: "a@b.co", password: "abc1" });
  assert.ok(!short.success && fieldErrorsFrom(short.error).password === "passwordShort");
  const noDigit = signUpSchema.safeParse({ fullName: "Rahim", email: "a@b.co", password: "abcdefghij" });
  assert.ok(!noDigit.success && fieldErrorsFrom(noDigit.error).password === "passwordWeak");
});

test("sign-up rejects an invalid email and an empty name", () => {
  const bad = signUpSchema.safeParse({ fullName: "", email: "nope", password: "secret123" });
  assert.ok(!bad.success);
  if (!bad.success) {
    const errors = fieldErrorsFrom(bad.error);
    assert.equal(errors.email, "invalidEmail");
    assert.equal(errors.fullName, "nameRequired");
  }
});

test("sign-in and forgot-password validate email", () => {
  assert.ok(signInSchema.safeParse({ email: "a@b.co", password: "x" }).success);
  assert.ok(!signInSchema.safeParse({ email: "a@b.co", password: "" }).success);
  assert.ok(!forgotSchema.safeParse({ email: "bad" }).success);
});

test("reset requires matching passwords", () => {
  const bad = resetSchema.safeParse({ password: "secret123", confirm: "secret124" });
  assert.ok(!bad.success && fieldErrorsFrom(bad.error).confirm === "passwordMismatch");
  assert.ok(resetSchema.safeParse({ password: "secret123", confirm: "secret123" }).success);
});
