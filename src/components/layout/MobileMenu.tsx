"use client";

import { useRef, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { CloseIcon, MenuIcon } from "./Icons";
import { NavLinks, type NavItem } from "./NavLinks";

/** Slide-in menu for screens below 1024 px, built on the native <dialog> (focus trap and Esc come with it). */
export function MobileMenu({ items, children }: { items: NavItem[]; children?: ReactNode }) {
  const t = useTranslations("common");
  const dialog = useRef<HTMLDialogElement>(null);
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
          <NavLinks items={items} column />
        </nav>
        <div className="mt-4 flex flex-col">{children}</div>
      </dialog>
    </div>
  );
}
