"use client";

import { useTranslations } from "next-intl";
import { startTransition, useActionState, type FormEvent, type ReactNode } from "react";
import { FormStatus } from "@/components/auth/FormStatus";
import { Button } from "@/components/ui/Button";
import type { FormState } from "@/features/auth/state";

/**
 * Form wrapper for admin edit screens. It sends the form to a Server Action
 * from onSubmit (not the form action prop), so React 19 does not reset the
 * inputs after a failed save and nobody loses what they typed.
 */
export function AdminForm({ action, children, submitLabel, className = "space-y-5" }: {
  action: (prev: FormState, formData: FormData) => Promise<FormState>;
  children: ReactNode;
  submitLabel?: string;
  className?: string;
}) {
  const t = useTranslations("admin");
  const [state, formAction, pending] = useActionState(action, null);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    startTransition(() => formAction(data));
  }

  const keys = state && !state.ok ? [state.error, ...Object.values(state.fieldErrors ?? {})] : [];
  const errors = [...new Set(keys.filter((k): k is string => Boolean(k)))];

  return (
    <form onSubmit={submit} className={className}>
      {children}
      {errors.length > 0 ? (
        <ul role="alert" className="space-y-1 rounded-control border border-error px-3 py-2 text-sm text-error">
          {errors.map((key) => <li key={key}>{t(`errors.${key}`)}</li>)}
        </ul>
      ) : null}
      {state?.ok ? <FormStatus message={t("saved")} /> : null}
      <Button type="submit" disabled={pending} aria-disabled={pending} className="sm:w-auto">
        {pending ? t("saving") : (submitLabel ?? t("save"))}
      </Button>
    </form>
  );
}
