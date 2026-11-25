"use client";

import { useTranslations } from "next-intl";
import { useActionState } from "react";
import { Field } from "@/components/ui/Field";
import { forgotPasswordAction } from "@/features/auth/password";
import { FormStatus } from "./FormStatus";
import { SubmitButton } from "./SubmitButton";
import { useFormText } from "./use-form-text";

export function ForgotPasswordForm() {
  const t = useTranslations("auth");
  const [state, action] = useActionState(forgotPasswordAction, null);
  const text = useFormText(state);
  return (
    <form action={action} noValidate className="space-y-4">
      <Field name="email" type="email" label={t("fields.email")} autoComplete="email"
        inputMode="email" defaultValue={state?.values?.email} error={text.field("email")} />
      <FormStatus error={text.error} message={text.message} />
      <SubmitButton label={t("forgot.submit")} />
    </form>
  );
}
