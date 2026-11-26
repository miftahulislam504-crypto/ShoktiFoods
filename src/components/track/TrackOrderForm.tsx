"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import { FormStatus } from "@/components/auth/FormStatus";
import { SubmitButton } from "@/components/auth/SubmitButton";
import { Field } from "@/components/ui/Field";
import { trackOrderAction } from "@/features/orders/track-action";
import { TrackResult } from "./TrackResult";

/** Order number and phone. Works without JavaScript (the form posts to the Server Action); the answer is drawn under the form. */
export function TrackOrderForm() {
  const t = useTranslations("trackOrder");
  const [state, action] = useActionState(trackOrderAction, null);
  const failed = state && !state.ok ? state : null;
  const fieldError = (name: string) => {
    const key = failed?.fieldErrors?.[name];
    return key ? t(`errors.${key}`) : undefined;
  };

  return (
    <>
      <form action={action} noValidate className="space-y-4">
        <Field name="orderNo" label={t("orderNo")} placeholder="SF-1001" autoComplete="off" autoCapitalize="characters"
          spellCheck={false} defaultValue={failed?.values.orderNo} error={fieldError("orderNo")} />
        <p className="-mt-2 text-[13px] text-muted">{t("orderNoHint")}</p>
        <Field name="phone" type="tel" label={t("phone")} inputMode="tel" autoComplete="tel"
          defaultValue={failed?.values.phone} error={fieldError("phone")} />
        <FormStatus error={failed?.error ? t(`errors.${failed.error}`) : undefined} />
        <SubmitButton label={t("submit")} />
      </form>
      {state?.ok ? <TrackResult key={state.order.orderNo} order={state.order} /> : null}
    </>
  );
}
