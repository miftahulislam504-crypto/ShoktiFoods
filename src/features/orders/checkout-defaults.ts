import "server-only";
import { createClient } from "@/lib/supabase/server";

export interface CheckoutDefaults {
  name: string;
  phone: string;
  email: string;
  district: string;
  area: string;
  address: string;
}

const EMPTY: CheckoutDefaults = { name: "", phone: "", email: "", district: "", area: "", address: "" };

/**
 * Pre-fills the checkout form for a signed-in customer from their profile and
 * default saved address (both protected by row level security). Guests get an empty form.
 */
export async function getCheckoutDefaults(user: { id: string; email?: string | null } | null): Promise<CheckoutDefaults> {
  if (!user) return EMPTY;
  const supabase = await createClient();
  const [{ data: profile }, { data: address }] = await Promise.all([
    supabase.from("profiles").select("full_name, phone").eq("id", user.id).maybeSingle(),
    supabase.from("addresses").select("recipient_name, phone, district, area, address_line").eq("user_id", user.id)
      .order("is_default", { ascending: false }).order("created_at", { ascending: false }).limit(1).maybeSingle(),
  ]);
  return {
    name: address?.recipient_name ?? profile?.full_name ?? "",
    phone: address?.phone ?? profile?.phone ?? "",
    email: user.email ?? "",
    district: address?.district ?? "",
    area: address?.area ?? "",
    address: address?.address_line ?? "",
  };
}
