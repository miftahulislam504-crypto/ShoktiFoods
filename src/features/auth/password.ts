"use server";

import { getLocale } from "next-intl/server";
import { redirect } from "next/navigation";
import { checkRateLimit } from "@/lib/rate-limit/check";
import { createClient } from "@/lib/supabase/server";
import { forgotSchema, resetSchema } from "./schemas";
import { fieldErrorsFrom, pickValues, type FormState } from "./state";
import { authCallbackUrl } from "./urls";

export async function forgotPasswordAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = forgotSchema.safeParse({ email: formData.get("email") });
  const values = pickValues(formData, ["email"]);
  if (!parsed.success) return { ok: false, fieldErrors: fieldErrorsFrom(parsed.error), values };

  if (!(await checkRateLimit("forgotPassword", parsed.data.email))) return { ok: false, error: "tooManyAttempts", values };

  const locale = await getLocale();
  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: authCallbackUrl(`/${locale}/auth/reset-password`),
  });
  // Rate limiting is the only error worth showing; anything else looks like
  // success so the form cannot be used to discover which emails have accounts.
  if (error?.status === 429) return { ok: false, error: "generic" };
  return { ok: true, message: "forgot.sent" };
}

export async function resetPasswordAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = resetSchema.safeParse({
    password: formData.get("password"),
    confirm: formData.get("confirm"),
  });
  if (!parsed.success) return { ok: false, fieldErrors: fieldErrorsFrom(parsed.error) };

  const supabase = await createClient();
  // Works only inside the short-lived recovery session created by the emailed link.
  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) {
    return { ok: false, error: error.code === "weak_password" ? "passwordWeak" : "linkExpired" };
  }
  redirect(`/${await getLocale()}`);
}
