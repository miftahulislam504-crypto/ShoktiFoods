import type { ReactNode } from "react";
import Link from "next/link";
import { adminT } from "@/features/admin/lang";

// Small shared pieces of the admin screens. Plain server components.

export const tableClass = "w-full min-w-[640px] text-left text-[15px]";
export const thClass = "border-b border-line px-3 py-2 text-sm font-medium text-muted";
export const tdClass = "border-b border-line px-3 py-2.5 align-top";
export const linkClass = "font-medium text-primary underline-offset-2 hover:underline";
export const smallButton =
  "inline-flex min-h-9 items-center justify-center rounded-control border border-primary bg-white px-3 text-sm font-medium text-primary hover:bg-soft disabled:opacity-50";
export const dangerButton =
  "inline-flex min-h-9 items-center justify-center rounded-control border border-error bg-white px-3 text-sm font-medium text-error hover:bg-sage";

export function PageHeader({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
      <h1 className="text-2xl font-semibold text-heading">{title}</h1>
      <div className="flex flex-wrap items-center gap-2">{children}</div>
    </div>
  );
}

export function Panel({ title, children, className = "" }: { title?: string; children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-card border border-line bg-white p-4 sm:p-5 ${className}`}>
      {title ? <h2 className="mb-4 text-lg font-semibold text-heading">{title}</h2> : null}
      {children}
    </section>
  );
}

export function LinkButton({ href, children }: { href: string; children: ReactNode }) {
  return <Link href={href} className={smallButton}>{children}</Link>;
}

export function TableWrap({ children }: { children: ReactNode }) {
  return <div className="overflow-x-auto rounded-card border border-line bg-white">{children}</div>;
}

/** Shows ?saved=1 and ?error=<key> set by plain form actions that redirect back. */
export async function Notice({ saved, error }: { saved?: string; error?: string }) {
  const { t } = await adminT("admin");
  if (error && /^[a-zA-Z]{2,40}$/.test(error)) {
    return <p role="alert" className="mb-4 rounded-control border border-error px-3 py-2 text-sm text-error">{t(`errors.${error}`)}</p>;
  }
  if (saved) return <p role="status" className="mb-4 rounded-control bg-soft px-3 py-2 text-sm text-heading">{t("saved")}</p>;
  return null;
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className="rounded-card border border-dashed border-line px-4 py-8 text-center text-muted">{children}</p>;
}

const tones = {
  good: "bg-soft text-primary",
  neutral: "bg-sage text-heading",
  warn: "border border-error text-error",
} as const;

export function Tag({ tone = "neutral", children }: { tone?: keyof typeof tones; children: ReactNode }) {
  return <span className={`inline-flex rounded-control px-2 py-0.5 text-sm font-medium ${tones[tone]}`}>{children}</span>;
}
