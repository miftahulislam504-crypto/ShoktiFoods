import { toLatinDigits } from "@/lib/format";

// Small readers for admin forms. All pure, so they are unit tested.

export function str(fd: FormData, name: string): string {
  const value = fd.get(name);
  return typeof value === "string" ? value.trim() : "";
}

/** Empty text becomes null (an unset optional field). */
export function optStr(fd: FormData, name: string): string | null {
  return str(fd, name) || null;
}

export function bool(fd: FormData, name: string): boolean {
  return fd.get(name) === "on" || fd.get(name) === "true";
}

/** Whole number or null. Bengali digits are accepted. */
export function int(fd: FormData, name: string): number | null {
  const text = toLatinDigits(str(fd, name));
  return /^-?\d{1,9}$/.test(text) ? Number(text) : null;
}

/**
 * Taka typed by staff ("1,250.50", Bengali digits allowed) to integer poisha.
 * Returns null for empty, negative, non-numeric or more than two decimals.
 */
export function takaToMinor(input: string): number | null {
  const text = toLatinDigits(input).replace(/[,\s]/g, "");
  if (!/^\d{1,9}(\.\d{1,2})?$/.test(text)) return null;
  const [whole, fraction = ""] = text.split(".");
  return Number(whole) * 100 + Number(fraction.padEnd(2, "0"));
}

/** Poisha to the text shown in an input ("125050" -> "1250.5"). */
export function minorToTaka(minor: number | null | undefined): string {
  if (minor === null || minor === undefined) return "";
  const whole = Math.trunc(minor / 100);
  const fraction = String(minor % 100).padStart(2, "0").replace(/0$/, "");
  return fraction === "0" || fraction === "" ? String(whole) : `${whole}.${fraction}`;
}

export const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
export const isSlug = (value: string): boolean => value.length <= 80 && SLUG.test(value);

/** Reads the named inputs as plain strings (missing ones become ""), ready for a Zod schema. */
export function readFields(fd: FormData, names: readonly string[]): Record<string, string> {
  return Object.fromEntries(names.map((name) => [name, str(fd, name)]));
}

/** Empty strings become null for the named optional fields. */
export function nullEmpty<T extends Record<string, unknown>>(data: T, keys: readonly string[]): T {
  const copy: Record<string, unknown> = { ...data };
  for (const key of keys) if (copy[key] === "") copy[key] = null;
  return copy as T;
}
