"use client";

import { useTranslations } from "next-intl";
import { useActionState } from "react";
import { Field } from "@/components/ui/Field";
import { signUpAction } from "@/features/auth/sign-up";
import { FormStatus } from "./FormStatus";
import { SubmitButton } from "./SubmitButton";
import { useFormText } from "./use-form-text";

export function SignUpForm() {
  const t = useTranslations("auth");
  const [state, action] = useActionState(signUpAction, null);
  const text = useFormText(state);
  return (
    <form action={action} noValidate className="space-y-4">
      <Field name="fullName" label={t("fields.fullName")} autoComplete="name"
        defaultValue={state?.values?.fullName} error={text.field("fullName")} />
      <Field name="email" type="email" label={t("fields.email")} autoComplete="email"
        inputMode="email" defaultValue={state?.values?.email} error={text.field("email")} />
      <Field name="password" type="password" label={t("fields.password")}
        autoComplete="new-password" error={text.field("password")} />
      <FormStatus error={text.error} message={text.message} />
      <SubmitButton label={t("signUp.submit")} />
    </form>
  );
}
