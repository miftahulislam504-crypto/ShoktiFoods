import Link from "next/link";
import { AdminIcon, type AdminIconName } from "../AdminIcons";

export type StatTone = "green" | "leaf" | "gold" | "terracotta";

/**
 * One figure on the dashboard. The whole card is a link to the screen where that number is worked on.
 * The label may wrap to two lines, so long names (and Bengali ones) are never cut off; the figure sits below it.
 */
export function StatCard({ href, label, value, icon, tone = "green", featured = false, className = "" }: {
  href: string;
  label: string;
  value: string;
  icon: AdminIconName;
  tone?: StatTone;
  featured?: boolean;
  className?: string;
}) {
  return (
    <Link href={href} className={`sf-lift relative flex h-full flex-col gap-2 p-4 ${featured ? "admin-featured" : "sf-surface"} ${className}`}>
      <span className="flex items-start justify-between gap-2">
        <span className={`min-h-8 text-[11px] font-semibold uppercase leading-4 tracking-[0.08em] ${featured ? "text-white/80" : "text-muted"}`}>{label}</span>
        <span className="admin-chip" data-size="sm" data-tone={featured ? "onDark" : tone}><AdminIcon name={icon} className="h-[18px] w-[18px]" /></span>
      </span>
      <span className={`break-words text-[22px] font-semibold leading-tight ${featured ? "text-white" : "text-heading"}`}>{value}</span>
    </Link>
  );
}
