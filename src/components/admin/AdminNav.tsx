"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export interface NavItem {
  href: string;
  label: string;
}

/** Section links. Scrolls sideways on a phone; the current section is marked for screen readers too. */
export function AdminNav({ items, label }: { items: NavItem[]; label: string }) {
  const pathname = usePathname();
  const isActive = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href));
  return (
    <nav aria-label={label} className="border-b border-line print:hidden">
      <ul className="mx-auto flex max-w-[1200px] gap-1 overflow-x-auto px-3 lg:px-6">
        {items.map((item) => (
          <li key={item.href} className="shrink-0">
            <Link
              href={item.href}
              aria-current={isActive(item.href) ? "page" : undefined}
              className={`inline-flex min-h-11 items-center border-b-2 px-3 text-[15px] font-medium ${
                isActive(item.href) ? "border-primary text-primary" : "border-transparent text-body hover:text-heading"
              }`}
            >
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
