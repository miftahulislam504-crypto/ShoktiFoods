import type { ZodError } from "zod";

/** Result returned by every auth Server Action. Values are auth.* translation keys. */
export type FormState = {
  ok: boolean;
  error?: string;
  message?: string;
  fieldErrors?: Record<string, string>;
  /** Non-secret inputs echoed back so a failed submit does not clear them. */
  values?: Record<string, string>;
} | null;

/** First error key per field, so the UI can show it next to the input. */
export function fieldErrorsFrom(error: ZodError): Record<string, string> {
  const result: Record<string, string> = {};
  for (const issue of error.issues) {
    const field = String(issue.path[0] ?? "form");
    if (!(field in result)) result[field] = issue.message;
  }
  return result;
}

/** Copies the named text inputs (never passwords) for echoing back to the form. */
export function pickValues(formData: FormData, names: string[]): Record<string, string> {
  const values: Record<string, string> = {};
  for (const name of names) {
    const value = formData.get(name);
    if (typeof value === "string") values[name] = value;
  }
  return values;
}
