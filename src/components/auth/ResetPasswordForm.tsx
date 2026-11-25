"use client";

import { useTranslations } from "next-intl";
import { useActionState } from "react";
import { Field } from "@/components/ui/Field";
import { resetPasswordAction } from "@/features/auth/password";
import { FormStatus } from "./FormStatus";
import { SubmitButton } from "./SubmitButton";
import { useFormText } from "./use-form-text";

export function ResetPasswordForm() {
  const t = useTranslations("auth");
  const [state, action] = useActionState(resetPasswordAction, null);
  const text = useFormText(state);
  return (
    <form action={action} noValidate className="space-y-4">
      <Field name="password" type="password" label={t("fields.newPassword")}
        autoComplete="new-password" error={text.field("password")} />
      <Field name="confirm" type="password" label={t("fields.confirmPassword")}
        autoComplete="new-password" error={text.field("confirm")} />
      <FormStatus error={text.error} />
      <SubmitButton label={t("reset.submit")} />
    </form>
  );
}
