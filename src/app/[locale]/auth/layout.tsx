import type { Metadata } from "next";
import type { ReactNode } from "react";

// Account pages are never indexed.
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function AuthLayout({ children }: { children: ReactNode }) {
  return <main className="mx-auto max-w-md px-5 py-12">{children}</main>;
}
