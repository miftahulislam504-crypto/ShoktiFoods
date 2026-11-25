import Link from "next/link";
import { fontVariables } from "@/lib/fonts";
import "./globals.css";

// Shown for URLs outside any language prefix. Text is bilingual on purpose:
// the visitor's language is unknown here.
export default function NotFound() {
  return (
    <html lang="en" className={fontVariables}>
      <body className="bg-white font-sans text-body antialiased">
        <main className="mx-auto max-w-md px-5 py-24 text-center">
          <h1 className="text-2xl font-semibold text-heading">Page not found</h1>
          <p className="mt-2" lang="bn">পাতাটি পাওয়া যায়নি</p>
          <Link href="/en" className="mt-6 inline-block text-primary underline">
            English
          </Link>
          <span className="mx-2 text-muted">|</span>
          <Link href="/bn" lang="bn" className="text-primary underline">
            বাংলা
          </Link>
        </main>
      </body>
    </html>
  );
}
