"use client";

import { useTranslations } from "next-intl";
import type { FormState } from "@/features/auth/state";

/** Turns the translation keys returned by the auth actions into display text. */
export function useFormText(state: FormState) {
  const t = useTranslations("auth");
  return {
    field: (name: string) => {
      const key = state?.fieldErrors?.[name];
      return key ? t(`errors.${key}`) : undefined;
    },
    error: state?.error ? t(`errors.${state.error}`) : undefined,
    message: state?.message ? t(state.message) : undefined,
  };
}
