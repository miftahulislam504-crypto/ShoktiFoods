import { createClient } from "@supabase/supabase-js";

function need(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing ${name}. Set it in .env.local (see .env.example).`);
  return value;
}

/** Service-role client for one-off scripts. Bypasses RLS: run only on your own machine. */
export function scriptClient() {
  const url = need("NEXT_PUBLIC_SUPABASE_URL");
  const key = process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) throw new Error("Missing SUPABASE_SECRET_KEY. Set it in .env.local.");
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

export type ScriptClient = ReturnType<typeof scriptClient>;
