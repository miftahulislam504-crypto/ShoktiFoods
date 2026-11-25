"use client";

import { useTranslations } from "next-intl";
import { useActionState } from "react";
import { Field } from "@/components/ui/Field";
import { signInAction } from "@/features/auth/sign-in";
import { FormStatus } from "./FormStatus";
import { SubmitButton } from "./SubmitButton";
import { useFormText } from "./use-form-text";

export function SignInForm({ next }: { next?: string }) {
  const t = useTranslations("auth");
  const [state, action] = useActionState(signInAction, null);
  const text = useFormText(state);
  return (
    <form action={action} noValidate className="space-y-4">
      {next ? <input type="hidden" name="next" value={next} /> : null}
      <Field name="email" type="email" label={t("fields.email")} autoComplete="email"
        inputMode="email" defaultValue={state?.values?.email} error={text.field("email")} />
      <Field name="password" type="password" label={t("fields.password")}
        autoComplete="current-password" error={text.field("password")} />
      <FormStatus error={text.error} />
      <SubmitButton label={t("signIn.submit")} />
    </form>
  );
}
