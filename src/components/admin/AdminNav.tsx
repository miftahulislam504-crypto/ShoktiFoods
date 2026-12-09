"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AdminIcon, type AdminIconName } from "./AdminIcons";

export interface NavItem {
  href: string;
  label: string;
  icon: AdminIconName;
}

export interface NavGroup {
  label: string;
  items: NavItem[];
}

/**
 * The admin menu, grouped (Overview, Sales, Catalog, Content, System). Used in the side bar on large screens and in the
 * slide-in menu on phones. The current section is a glossy green pill and is marked for screen readers too.
 */
export function AdminNavList({ groups, label }: { groups: NavGroup[]; label: string }) {
  const pathname = usePathname();
  const isActive = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname === href || pathname.startsWith(`${href}/`));
  return (
    <nav aria-label={label}>
      {groups.map((group) => (
        <div key={group.label} className="mb-5 last:mb-0">
          <p className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">{group.label}</p>
          <ul className="space-y-0.5">
            {group.items.map((item) => {
              const active = isActive(item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`group flex min-h-11 items-center gap-3 rounded-control px-3 text-[15px] font-medium transition duration-300 ease-out ${
                      active ? "sf-gloss bg-primary text-white" : "text-body hover:bg-white/80 hover:text-primary hover:shadow-card"
                    }`}
                  >
                    <AdminIcon name={item.icon} className={`h-5 w-5 shrink-0 transition-transform duration-300 ${active ? "" : "group-hover:scale-110"}`} />
                    <span className="truncate">{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}
