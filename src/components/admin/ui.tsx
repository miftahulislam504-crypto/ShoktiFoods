import type { ReactNode } from "react";
import Link from "next/link";
import { adminT } from "@/features/admin/lang";
import type { OrderStatus } from "@/features/orders/status";
import { smallButton } from "./styles";

// Small shared pieces of the admin screens. Plain server components.
// Client components must import class names from "./styles", not from this file.
export { tableClass, thClass, tdClass, linkClass, smallButton, dangerButton } from "./styles";

export function PageHeader({ title, subtitle, children }: { title: string; subtitle?: string; children?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-2xl font-semibold text-heading">{title}</h1>
        {subtitle ? <p className="mt-1 text-sm text-muted">{subtitle}</p> : null}
      </div>
      <div className="flex flex-wrap items-center gap-2">{children}</div>
    </div>
  );
}

/** A glass card. `action` is a small link or button at the right end of the title. */
export function Panel({ title, action, children, className = "" }: { title?: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`sf-surface min-w-0 p-4 sm:p-5 ${className}`}>
      {title ? (
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-lg font-semibold text-heading">{title}</h2>
          {action}
        </div>
      ) : null}
      {children}
    </section>
  );
}

export function LinkButton({ href, children }: { href: string; children: ReactNode }) {
  return <Link href={href} className={smallButton}>{children}</Link>;
}

/** Scrolls sideways on a phone. `flush` drops the card look, for a table that already sits inside a Panel. */
export function TableWrap({ children, flush = false }: { children: ReactNode; flush?: boolean }) {
  return <div className={`overflow-x-auto rounded-card ${flush ? "" : "sf-surface"}`}>{children}</div>;
}

/** Shows ?saved=1 and ?error=<key> set by plain form actions that redirect back. */
export async function Notice({ saved, error }: { saved?: string; error?: string }) {
  const { t } = await adminT("admin");
  if (error && /^[a-zA-Z]{2,40}$/.test(error)) {
    return <p role="alert" className="mb-4 rounded-control border border-error bg-white/70 px-3 py-2 text-sm text-error">{t(`errors.${error}`)}</p>;
  }
  if (saved) return <p role="status" className="mb-4 rounded-control border border-leaf/30 bg-soft px-3 py-2 text-sm text-heading">{t("saved")}</p>;
  return null;
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className="rounded-card border border-dashed border-line bg-white/40 px-4 py-8 text-center text-muted">{children}</p>;
}

const tones = {
  good: "bg-soft text-primary",
  neutral: "bg-sage text-heading",
  warn: "border border-error bg-white/60 text-error",
} as const;

export function Tag({ tone = "neutral", children }: { tone?: keyof typeof tones; children: ReactNode }) {
  return <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${tones[tone]}`}>{children}</span>;
}

// One pill colour per order status, so a list can be scanned at a glance. Text colours keep 4.5:1 on their background.
const statusTones: Record<OrderStatus, string> = {
  pending: "bg-gold/20 text-heading",
  confirmed: "bg-soft text-primary",
  processing: "bg-sage text-primary-dark",
  shipped: "bg-leaf/15 text-primary-dark",
  delivered: "bg-primary text-white",
  cancelled: "border border-error bg-white/60 text-error",
  returned: "border border-accent/40 bg-accent/10 text-heading",
};

export function StatusPill({ status, children }: { status: OrderStatus; children: ReactNode }) {
  return <span className={`inline-flex shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusTones[status]}`}>{children}</span>;
}
