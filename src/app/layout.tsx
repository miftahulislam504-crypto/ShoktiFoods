import type { ReactNode } from "react";

// The real <html> and <body> live in app/[locale]/layout.tsx and app/admin/layout.tsx.
// A root layout file is still required because app/not-found.tsx exists.
export default function RootLayout({ children }: { children: ReactNode }) {
  return children;
}
