"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Field } from "@/components/ui/Field";

export interface WalletNumbers {
  bkash: string | null;
  nagad: string | null;
}

const option = "flex min-h-11 cursor-pointer items-start gap-3 rounded-control border border-line p-3.5 transition-colors hover:border-primary/50 has-[:checked]:border-primary has-[:checked]:bg-soft";

/**
 * Payment choice: cash on delivery, or a bKash / Nagad transaction ID. The wallet
 * choice shows the receiving number set in the admin panel. A hidden "payment"
 * input carries the final method (cod, bkash or nagad) to the Server Action.
 */
export function PaymentFields({ wallets, transactionId, transactionIdError, initialMethod }: {
  wallets: WalletNumbers;
  transactionId?: string;
  transactionIdError?: string;
  initialMethod: string;
}) {
  const t = useTranslations("checkout");
  const available = (["bkash", "nagad"] as const).filter((w) => wallets[w]);
  const [mode, setMode] = useState<"cod" | "wallet">(initialMethod !== "cod" && available.length > 0 ? "wallet" : "cod");
  const [wallet, setWallet] = useState<"bkash" | "nagad">(initialMethod === "nagad" ? "nagad" : available[0] ?? "bkash");
  const number = wallets[wallet];

  return (
    <fieldset className="space-y-3">
      <legend className="mb-1 text-lg font-semibold text-heading">{t("paymentTitle")}</legend>
      <input type="hidden" name="payment" value={mode === "cod" ? "cod" : wallet} />

      <label className={option}>
        <input type="radio" name="paymentMode" checked={mode === "cod"} onChange={() => setMode("cod")} className="mt-1 h-4 w-4 accent-primary" />
        <span><span className="block font-medium text-heading">{t("cod")}</span><span className="text-sm">{t("codHint")}</span></span>
      </label>

      {available.length > 0 ? (
        <label className={option}>
          <input type="radio" name="paymentMode" checked={mode === "wallet"} onChange={() => setMode("wallet")} className="mt-1 h-4 w-4 accent-primary" />
          <span><span className="block font-medium text-heading">{t("wallet")}</span><span className="text-sm">{t("walletHint")}</span></span>
        </label>
      ) : null}

      {mode === "wallet" ? (
        <div className="space-y-3 rounded-card border border-line bg-surface-muted p-4">
          <div role="group" aria-label={t("walletChoice")} className="flex gap-2">
            {available.map((w) => (
              <button key={w} type="button" aria-pressed={wallet === w} onClick={() => setWallet(w)}
                className={`min-h-11 flex-1 rounded-control px-4 font-medium ${wallet === w ? "border-2 border-primary bg-soft text-primary" : "border border-field bg-white text-heading hover:border-primary"}`}>
                {t(w)}
              </button>
            ))}
          </div>
          <p className="text-sm">{t("sendTo", { wallet: t(wallet) })} <strong className="text-heading">{number}</strong></p>
          <Field name="transactionId" label={t("transactionId")} defaultValue={transactionId} error={transactionIdError}
            autoComplete="off" autoCapitalize="characters" spellCheck={false} />
          <p className="text-sm text-muted">{t("verifyNote")}</p>
        </div>
      ) : null}
    </fieldset>
  );
}
