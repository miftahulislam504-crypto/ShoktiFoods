"use client";

import { useActionState, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { FormStatus } from "@/components/auth/FormStatus";
import { SubmitButton } from "@/components/auth/SubmitButton";
import { Field } from "@/components/ui/Field";
import { SelectField, TextAreaField } from "@/components/ui/FieldControls";
import { placeOrderAction } from "@/features/orders/place-order";
import type { CheckoutDefaults } from "@/features/orders/checkout-defaults";
import { PaymentFields, type WalletNumbers } from "./PaymentFields";

interface Props {
  districts: { value: string; label: string }[];
  /** Receiving numbers already formatted for the page language. */
  wallets: WalletNumbers;
  defaults: CheckoutDefaults;
  /** Server-rendered order summary (items and totals). */
  summary: ReactNode;
}

/** Delivery details, payment and the order button. Validation messages are checkout.errors.* keys returned by the Server Action. */
export function CheckoutForm({ districts, wallets, defaults, summary }: Props) {
  const t = useTranslations("checkout");
  const [state, action] = useActionState(placeOrderAction, null);
  const value = (name: keyof CheckoutDefaults) => state?.values?.[name] ?? defaults[name];
  const err = (name: string) => (state?.fieldErrors?.[name] ? t(`errors.${state.fieldErrors[name]}`) : undefined);

  return (
    <form action={action} noValidate className="grid gap-6 lg:grid-cols-[1fr_400px] lg:items-start lg:gap-10">
      <div className="space-y-5">
        <div className="sf-surface p-5 sm:p-6">
        <fieldset className="space-y-4">
          <legend className="mb-1 text-lg font-semibold text-heading">{t("detailsTitle")}</legend>
          <Field name="name" label={t("name")} autoComplete="name" defaultValue={value("name")} error={err("name")} />
          <Field name="phone" label={t("phone")} type="tel" inputMode="tel" autoComplete="tel" defaultValue={value("phone")} error={err("phone")} />
          <Field name="email" label={t("email")} type="email" inputMode="email" autoComplete="email" defaultValue={value("email")} error={err("email")} />
          <SelectField name="district" label={t("district")} placeholder={t("districtPlaceholder")} options={districts}
            defaultValue={value("district")} error={err("district")} autoComplete="address-level1" />
          <Field name="area" label={t("area")} autoComplete="address-level2" defaultValue={value("area")} error={err("area")} />
          <TextAreaField name="address" label={t("address")} rows={3} autoComplete="street-address" defaultValue={value("address")} error={err("address")} />
          <TextAreaField name="note" label={t("note")} rows={2} defaultValue={state?.values?.note} error={err("note")} />
        </fieldset>
        </div>

        <div className="sf-surface p-5 sm:p-6">
          <PaymentFields wallets={wallets} initialMethod={state?.values?.payment ?? "cod"}
            transactionId={state?.values?.transactionId} transactionIdError={err("transactionId")} />
          {err("payment") ? <p role="alert" className="mt-3 text-sm text-error">{err("payment")}</p> : null}
        </div>
      </div>

      <div className="sf-surface h-fit space-y-4 p-5 lg:sticky lg:top-24">
        <h2 className="text-lg font-semibold text-heading">{t("summaryTitle")}</h2>
        {summary}
        <FormStatus error={state?.error ? t(`errors.${state.error}`) : undefined} />
        <SubmitButton label={t("placeOrder")} />
        <p className="text-center text-sm text-muted">{t("serverCheck")}</p>
      </div>
    </form>
  );
}
