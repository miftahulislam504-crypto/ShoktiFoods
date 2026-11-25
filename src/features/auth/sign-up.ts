"use server";

import { getLocale } from "next-intl/server";
import { checkRateLimit } from "@/lib/rate-limit/check";
import { createClient } from "@/lib/supabase/server";
import { signUpSchema } from "./schemas";
import { fieldErrorsFrom, pickValues, type FormState } from "./state";
import { authCallbackUrl } from "./urls";

export async function signUpAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = signUpSchema.safeParse({
    fullName: formData.get("fullName"),
    email: formData.get("email"),
    password: formData.get("password"),
  });
  const values = pickValues(formData, ["fullName", "email"]);
  if (!parsed.success) return { ok: false, fieldErrors: fieldErrorsFrom(parsed.error), values };

  if (!(await checkRateLimit("signUp"))) return { ok: false, error: "tooManyAttempts", values };

  const locale = await getLocale();
  const supabase = await createClient();
  const { error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: { full_name: parsed.data.fullName },
      emailRedirectTo: authCallbackUrl(`/${locale}`),
    },
  });
  if (error) {
    return { ok: false, error: error.code === "weak_password" ? "passwordWeak" : "generic", values };
  }
  return { ok: true, message: "signUp.checkEmail" };
}
