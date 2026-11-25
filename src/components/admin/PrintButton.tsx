"use client";

import { smallButton } from "./ui";

export function PrintButton({ label }: { label: string }) {
  return <button type="button" onClick={() => window.print()} className={`${smallButton} print:hidden`}>{label}</button>;
}
