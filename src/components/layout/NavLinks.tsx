"use client";

import { Link, usePathname } from "@/i18n/navigation";

export interface NavItem {
  href: string;
  label: string;
}

/** Main menu links. The current section gets aria-current and the green accent. */
export function NavLinks({ items, column = false }: { items: NavItem[]; column?: boolean }) {
  const pathname = usePathname();
  return (
    <ul className={column ? "flex flex-col" : "flex items-center gap-7"}>
      {items.map(({ href, label }) => {
        const active = href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
        return (
          <li key={href}>
            <Link
              href={href}
              aria-current={active ? "page" : undefined}
              className={`inline-flex min-h-11 items-center rounded-control px-1 transition-colors hover:text-primary ${
                active ? "font-semibold text-primary" : "text-heading"
              } ${column ? "w-full border-b border-line py-3 text-lg" : ""}`}
            >
              {label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
