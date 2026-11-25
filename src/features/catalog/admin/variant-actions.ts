"use server";

import { revalidatePath } from "next/cache";
import { mapAdminError } from "@/features/admin/errors";
import { bool, readFields, str, takaToMinor } from "@/features/admin/form";
import { staffContext } from "@/features/admin/guard";
import { failed, saved } from "@/features/admin/result";
import { fieldErrorsFrom, type FormState } from "@/features/auth/state";
import { isUuid } from "@/features/cart/cookie";
import { variantSchema, VARIANT_FIELDS } from "./schemas";

/** Validates a variant form and converts taka to poisha. Money never goes through floating point. */
function readVariant(fd: FormData) {
  const parsed = variantSchema.safeParse(readFields(fd, VARIANT_FIELDS));
  if (!parsed.success) return { ok: false, state: failed("invalid", fieldErrorsFrom(parsed.error)) } as const;
  const d = parsed.data;
  const price = takaToMinor(d.price);
  const compare = d.compare_at === "" ? null : takaToMinor(d.compare_at);
  if (price === null || price <= 0) return { ok: false, state: failed("invalid", { price: "priceInvalid" }) } as const;
  if (d.compare_at !== "" && (compare === null || compare <= price)) return { ok: false, state: failed("invalid", { compare_at: "compareLower" }) } as const;
  return {
    ok: true,
    row: {
      sku: d.sku.toUpperCase(), label_bn: d.label_bn, label_en: d.label_en,
      weight_grams: d.weight_grams === "" ? null : Number(d.weight_grams),
      price_minor: price, compare_at_minor: compare, sort_order: Number(d.sort_order),
      is_active: bool(fd, "is_active"),
    },
  } as const;
}

export async function addVariantAction(_prev: FormState, fd: FormData): Promise<FormState> {
  const { supabase } = await staffContext();
  const productId = str(fd, "product_id");
  if (!isUuid(productId)) return failed("invalid");
  const read = readVariant(fd);
  if (!read.ok) return read.state;
  const { error } = await supabase.from("product_variants").insert({ ...read.row, product_id: productId });
  if (error) return failed(mapAdminError(error));
  revalidatePath(`/admin/products/${productId}`);
  return saved();
}

export async function updateVariantAction(_prev: FormState, fd: FormData): Promise<FormState> {
  const { supabase } = await staffContext();
  const id = str(fd, "id");
  if (!isUuid(id)) return failed("invalid");
  const read = readVariant(fd);
  if (!read.ok) return read.state;
  const { error } = await supabase.from("product_variants").update(read.row).eq("id", id);
  if (error) return failed(mapAdminError(error));
  return saved();
}
