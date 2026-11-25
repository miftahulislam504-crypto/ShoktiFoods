"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { getLocale } from "next-intl/server";
import { fieldErrorsFrom, type FormState } from "@/features/auth/state";
import { privateCookie, writeCartEntries } from "@/features/cart/cart-store";
import { isUuid } from "@/features/cart/cookie";
import { getCart } from "@/features/cart/load";
import type { Locale } from "@/i18n/locales";
import { getCurrentUser } from "@/lib/auth/session";
import { checkRateLimit } from "@/lib/rate-limit/check";
import { createAdminClient } from "@/lib/supabase/admin";
import { isOrderNo, LAST_ORDER_COOKIE, LAST_ORDER_MAX_AGE, serializeLastOrder } from "./confirmation-cookie";
import { mapOrderError } from "./errors";
import { notifyOwnerOfOrder } from "./notify-owner";
import { checkoutSchema, CHECKOUT_FIELDS, normalizePhone, normalizeTransactionId, readCheckoutForm } from "./schemas";
import { isWalletMethod, type PaymentMethod } from "./status";

/**
 * Places the order. Everything the customer typed is validated here, and the
 * cart is re-read from the database; prices and totals on screen are never
 * trusted. create_order (SQL) recomputes prices, delivery and stock inside one
 * transaction. Returns form state with checkout.errors.* keys on failure.
 */
export async function placeOrderAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const input = readCheckoutForm(formData);
  const values = Object.fromEntries(CHECKOUT_FIELDS.map((f) => [f, input[f]]));
  const parsed = checkoutSchema.safeParse(input);
  if (!parsed.success) return { ok: false, fieldErrors: fieldErrorsFrom(parsed.error), values };

  const locale = (await getLocale()) as Locale;
  const cart = await getCart(locale);
  if (cart.lines.length === 0) return { ok: false, error: "emptyCart", values };
  if (cart.lines.some((l) => !l.inStock)) return { ok: false, error: "outOfStock", values };
  if (cart.blocked) return { ok: false, error: "generic", values };

  const data = parsed.data;
  // Counted only after the form is valid, so a typo does not use up an attempt.
  if (!(await checkRateLimit("checkout", normalizePhone(data.phone)))) return { ok: false, error: "tooManyAttempts", values };
  const method = data.payment as PaymentMethod;
  const user = await getCurrentUser();
  const db = createAdminClient();
  const { data: created, error } = await db.rpc("create_order", {
    p_user_id: user?.id ?? null,
    p_locale: locale,
    p_name: data.name,
    p_phone: normalizePhone(data.phone),
    p_email: data.email || null,
    p_district: data.district,
    p_area: data.area || null,
    p_address: data.address,
    p_note: data.note || null,
    p_payment_method: method,
    p_transaction_id: isWalletMethod(method) ? normalizeTransactionId(data.transactionId) : null,
    p_items: cart.lines.map((l) => ({ variant_id: l.variantId, quantity: l.quantity })),
  });
  if (error) {
    console.error("create_order failed", { code: error.code, message: error.message });
    return { ok: false, error: mapOrderError(error).key, values };
  }

  const result = created as { order_no?: unknown; public_token?: unknown } | null;
  const orderNo = result?.order_no;
  const token = result?.public_token;
  if (!isOrderNo(orderNo) || !isUuid(token)) {
    console.error("create_order returned an unexpected result");
    return { ok: false, error: "generic", values };
  }

  const store = await cookies();
  store.set(LAST_ORDER_COOKIE, serializeLastOrder(orderNo, token), privateCookie(LAST_ORDER_MAX_AGE));
  await writeCartEntries([]);
  after(() => notifyOwnerOfOrder(orderNo)); // e-mail to the owner, after the response; never blocks the order
  redirect(`/${locale}/checkout/confirmation/${orderNo}`);
}
