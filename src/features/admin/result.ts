import type { FormState } from "@/features/auth/state";

export const saved = (): FormState => ({ ok: true, message: "saved" });
export const failed = (error: string, fieldErrors?: Record<string, string>): FormState => ({ ok: false, error, fieldErrors });
