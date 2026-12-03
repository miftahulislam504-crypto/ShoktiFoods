"use client";

import { useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { BrandLogo } from "./BrandLogo";
import { ChevronDownIcon, CloseIcon, MenuIcon } from "./Icons";
import { LanguageChoice } from "./LanguageChoice";
import type { NavItem } from "./NavLinks";

export interface MenuCategory {
  slug: string;
  name: string;
}

const row = "flex min-h-12 w-full items-center justify-between rounded-control px-3 text-[17px] transition-colors";

/**
 * Slide-in menu for screens below 1024 px, built on the native <dialog> (focus trap and Esc come with it).
 * "Categories" opens the category list right under it; every other entry is a plain link. The language choice sits at the bottom.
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
        className="inline-flex h-11 w-11 items-center justify-center rounded-full text-heading transition-colors hover:bg-soft">
        <MenuIcon />
      </button>
      <dialog
        ref={dialog}
        data-sheet="start"
        aria-label={t("primaryNav")}
        onClick={(event) => {
          const target = event.target as HTMLElement;
          if (target === dialog.current || target.closest("a")) dialog.current?.close();
        }}
        className="m-0 h-full max-h-none w-[86%] max-w-sm overflow-y-auto rounded-r-panel bg-white p-5 shadow-lift backdrop:bg-heading/40 backdrop:backdrop-blur-[2px]"
      >
        <div className="mb-4 flex items-center justify-between">
          <BrandLogo className="h-10 w-auto saturate-[.75] brightness-[1.08]" />
          <button type="button" aria-label={t("close")} onClick={() => dialog.current?.close()}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full text-heading transition-colors hover:bg-soft">
            <CloseIcon />
          </button>
        </div>
        <nav aria-label={t("primaryNav")}>
          <ul className="space-y-1">
            {items.map(({ href, label }) => {
              const tone = isActive(href) ? "bg-soft font-semibold text-primary" : "text-heading hover:bg-surface-muted hover:text-primary";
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
                    <ChevronDownIcon className={`h-5 w-5 transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
                  </button>
                  <ul id="menu-categories" hidden={!open} className="mt-1 rounded-control bg-surface-muted p-1.5">
                    {categories.map((c) => (
                      <li key={c.slug}>
                        <Link href={`/categories/${c.slug}`} className="flex min-h-11 items-center rounded-control px-3 text-base text-body transition-colors hover:bg-soft hover:text-primary">{c.name}</Link>
                      </li>
                    ))}
                    <li>
                      <Link href="/categories" className="flex min-h-11 items-center rounded-control px-3 text-base font-medium text-primary hover:bg-soft">{nav("allCategories")}</Link>
                    </li>
                  </ul>
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="mt-6 border-t border-line pt-5"><LanguageChoice /></div>
      </dialog>
    </div>
  );
}
