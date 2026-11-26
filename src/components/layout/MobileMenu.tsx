"use client";

import { useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { ChevronDownIcon, CloseIcon, MenuIcon } from "./Icons";
import type { NavItem } from "./NavLinks";

export interface MenuCategory {
  slug: string;
  name: string;
}

const row = "flex min-h-11 w-full items-center justify-between rounded-control border-b border-line px-1 py-3 text-lg transition-colors hover:text-primary";

/**
 * Slide-in menu for screens below 1024 px, built on the native <dialog> (focus trap and Esc come with it).
 * "Categories" opens the category list right under it; every other entry is a plain link.
 */
export function MobileMenu({ items, categories }: { items: NavItem[]; categories: MenuCategory[] }) {
  const t = useTranslations("common");
  const nav = useTranslations("nav");
  const pathname = usePathname();
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`));

  return (
    <div className="lg:hidden">
      <button type="button" aria-label={t("menu")} onClick={() => dialog.current?.showModal()}
        className="inline-flex h-11 w-11 items-center justify-center text-heading">
        <MenuIcon />
      </button>
      <dialog
        ref={dialog}
        aria-label={t("primaryNav")}
        onClick={(event) => {
          const target = event.target as HTMLElement;
          if (target === dialog.current || target.closest("a")) dialog.current?.close();
        }}
        className="m-0 h-full max-h-none w-[85%] max-w-sm overflow-y-auto bg-white p-5 backdrop:bg-black/40"
      >
        <div className="mb-2 flex justify-end">
          <button type="button" aria-label={t("close")} onClick={() => dialog.current?.close()}
            className="inline-flex h-11 w-11 items-center justify-center text-heading">
            <CloseIcon />
          </button>
        </div>
        <nav aria-label={t("primaryNav")}>
          <ul>
            {items.map(({ href, label }) => {
              const tone = isActive(href) ? "font-semibold text-primary" : "text-heading";
              if (href !== "/categories" || categories.length === 0) {
                return (
                  <li key={href}>
                    <Link href={href} aria-current={isActive(href) ? "page" : undefined} className={`${row} ${tone}`}>{label}</Link>
                  </li>
                );
              }
              return (
                <li key={href}>
                  <button type="button" aria-expanded={open} aria-controls="menu-categories" onClick={() => setOpen(!open)} className={`${row} ${tone}`}>
                    {label}
                    <ChevronDownIcon className={`h-5 w-5 transition-transform ${open ? "rotate-180" : ""}`} />
                  </button>
                  <ul id="menu-categories" hidden={!open} className="border-b border-line bg-page/60 py-1 pl-4">
                    {categories.map((c) => (
                      <li key={c.slug}>
                        <Link href={`/categories/${c.slug}`} className="flex min-h-11 items-center px-1 text-base text-body hover:text-primary">{c.name}</Link>
                      </li>
                    ))}
                    <li>
                      <Link href="/categories" className="flex min-h-11 items-center px-1 text-base font-medium text-primary">{nav("allCategories")}</Link>
                    </li>
                  </ul>
                </li>
              );
            })}
          </ul>
        </nav>
      </dialog>
    </div>
  );
}
