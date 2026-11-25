// Banner schedules are typed in Bangladesh time (UTC+6, no daylight saving)
// and stored as UTC timestamps.
const DHAKA_OFFSET_MS = 6 * 60 * 60 * 1000;
const LOCAL = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;

/** "2026-12-01T09:30" (a datetime-local value, Dhaka time) to an ISO timestamp, or null when empty or invalid. */
export function fromDhakaInput(value: string): string | null {
  if (!LOCAL.test(value)) return null;
  const date = new Date(`${value}:00+06:00`);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

/** An ISO timestamp to the datetime-local value shown in the form, in Dhaka time. */
export function toDhakaInput(iso: string | null | undefined): string {
  if (!iso) return "";
  const time = new Date(iso).getTime();
  return Number.isNaN(time) ? "" : new Date(time + DHAKA_OFFSET_MS).toISOString().slice(0, 16);
}
