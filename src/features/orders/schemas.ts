import { z } from "zod";
import { toLatinDigits } from "@/lib/format";
import { isDistrict } from "./districts";
import { isPaymentMethod, isWalletMethod } from "./status";

// Error messages are translation keys (checkout.errors.*), not display text.

/** Accepts Bengali or Latin digits, spaces, dashes and a +88 / 88 prefix. Returns 01XXXXXXXXX or null. */
export function normalizePhone(input: string): string | null {
  const digits = toLatinDigits(input).replace(/[\s\-().]/g, "").replace(/^\+/, "");
  const local = /^8801\d{9}$/.test(digits) ? digits.slice(2) : digits;
  return /^01[3-9]\d{8}$/.test(local) ? local : null;
}

/** bKash and Nagad transaction IDs are letters and digits; store them upper-case. */
export function normalizeTransactionId(input: string): string | null {
  const value = input.replace(/\s+/g, "").toUpperCase();
  return /^[A-Z0-9]{6,20}$/.test(value) ? value : null;
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const checkoutSchema = z
  .object({
    name: z.string().trim().min(2, "nameRequired").max(80, "nameLong"),
    phone: z.string().trim().refine((v) => normalizePhone(v) !== null, "phoneInvalid"),
    email: z.string().trim().max(120, "emailInvalid").refine((v) => v === "" || EMAIL.test(v), "emailInvalid"),
    district: z.string().refine(isDistrict, "districtRequired"),
    area: z.string().trim().max(80, "areaLong"),
    address: z.string().trim().min(8, "addressShort").max(300, "addressLong"),
    note: z.string().trim().max(500, "noteLong"),
    payment: z.string().refine(isPaymentMethod, "paymentRequired"),
    transactionId: z.string().trim(),
  })
  .superRefine((data, ctx) => {
    if (isPaymentMethod(data.payment) && isWalletMethod(data.payment) && normalizeTransactionId(data.transactionId) === null) {
      ctx.addIssue({ code: "custom", path: ["transactionId"], message: "transactionIdInvalid" });
    }
  });

export type CheckoutInput = z.infer<typeof checkoutSchema>;

export const CHECKOUT_FIELDS = ["name", "phone", "email", "district", "area", "address", "note", "payment", "transactionId"] as const;

/** Reads the checkout form into plain strings (missing fields become ""). */
export function readCheckoutForm(formData: FormData): Record<string, string> {
  const input: Record<string, string> = {};
  for (const field of CHECKOUT_FIELDS) {
    const value = formData.get(field);
    input[field] = typeof value === "string" ? value : "";
  }
  return input;
}
