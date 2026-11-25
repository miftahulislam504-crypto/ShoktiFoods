"use server";

import { getLocale } from "next-intl/server";
import { redirect } from "next/navigation";
import { checkRateLimit } from "@/lib/rate-limit/check";
import { safeNextPath } from "@/lib/safe-redirect";
import { createClient } from "@/lib/supabase/server";
import { signInSchema } from "./schemas";
import { fieldErrorsFrom, pickValues, type FormState } from "./state";

export async function signInAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = signInSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  const values = pickValues(formData, ["email"]);
  if (!parsed.success) return { ok: false, fieldErrors: fieldErrorsFrom(parsed.error), values };

  if (!(await checkRateLimit("signIn", parsed.data.email))) return { ok: false, error: "tooManyAttempts", values };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) {
    // Same message for wrong email and wrong password: no account enumeration.
    const code = error.code === "email_not_confirmed" ? "emailNotConfirmed" : "invalidCredentials";
    return { ok: false, error: code, values };
  }

  const locale = await getLocale();
  redirect(safeNextPath(formData.get("next"), `/${locale}`));
}
