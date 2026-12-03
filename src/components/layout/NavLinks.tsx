"use client";

import { Link, usePathname } from "@/i18n/navigation";

export interface NavItem {
  href: string;
  label: string;
}

/** Main menu links. The current section gets aria-current, the green accent and an underline; hovering draws the underline in. */
export function NavLinks({ items, column = false }: { items: NavItem[]; column?: boolean }) {
  const pathname = usePathname();
  return (
    <ul className={column ? "flex flex-col" : "flex items-center gap-6 xl:gap-8"}>
      {items.map(({ href, label }) => {
        const active = href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
        const line = "after:absolute after:inset-x-1 after:bottom-1.5 after:h-0.5 after:origin-left after:rounded-full after:bg-primary after:transition-transform after:duration-300";
        return (
          <li key={href}>
            <Link
              href={href}
              aria-current={active ? "page" : undefined}
              className={`relative inline-flex min-h-11 items-center rounded-control px-1 text-[15px] transition-colors hover:text-primary ${line} ${
                active ? "font-semibold text-primary after:scale-x-100" : "font-medium text-heading after:scale-x-0 hover:after:scale-x-100"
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
