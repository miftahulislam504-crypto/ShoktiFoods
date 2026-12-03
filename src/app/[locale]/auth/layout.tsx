import type { Metadata } from "next";
import type { ReactNode } from "react";
import { BrandLogo } from "@/components/layout/BrandLogo";
import { Link } from "@/i18n/navigation";

// Account pages are never indexed.
export const metadata: Metadata = { robots: { index: false, follow: false } };

/** Sign-in, sign-up and password pages: the logo (a link home) above a white card on the soft green page. */
export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="mx-auto max-w-md px-4 py-10 sm:py-14">
      <Link href="/" className="mx-auto mb-6 block w-fit rounded-xl">
        <BrandLogo priority className="h-14 w-auto saturate-[.75] brightness-[1.08]" />
      </Link>
      <div className="sf-surface p-6 sm:p-8">{children}</div>
    </main>
  );
}
