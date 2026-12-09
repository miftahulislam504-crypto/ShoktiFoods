"use client";

import Link from "next/link";
import { useRef, type ReactNode } from "react";
import { BrandLogo } from "@/components/layout/BrandLogo";
import { AdminIcon } from "./AdminIcons";
import { AdminNavList, type NavGroup } from "./AdminNav";

export interface ShellLabels {
  menu: string;
  close: string;
  navLabel: string;
  viewStore: string;
  settings: string;
}

const iconButton = "inline-flex h-11 w-11 items-center justify-center rounded-full text-heading transition duration-300 hover:bg-white/80 hover:shadow-card active:scale-95";
const chip = "inline-flex min-h-10 items-center gap-2 rounded-full border border-white/80 bg-white/70 px-3.5 text-sm font-medium text-heading shadow-card transition duration-300 hover:bg-white hover:text-primary active:scale-95";

/**
 * The frame around every admin page: a frosted side bar on large screens, a slim top bar with a slide-in menu on phones.
 * Both are hidden when printing, so the order print page stays clean.
 */
export function AdminShell({ groups, labels, roleLabel, children }: { groups: NavGroup[]; labels: ShellLabels; roleLabel: string; children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const role = (
    <Link href="/admin/settings" title={labels.settings} className={chip}>
      <AdminIcon name="staff" className="h-4 w-4 text-primary" />
      {roleLabel}
    </Link>
  );

  return (
    <div>
      <aside className="sf-glass fixed inset-y-0 left-0 z-40 hidden w-[264px] flex-col border-r border-white/70 print:hidden lg:flex">
        <div className="flex h-16 shrink-0 items-center px-5">
          <Link href="/admin" aria-label={labels.navLabel}><BrandLogo className="h-9 w-auto" priority /></Link>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-3 pb-4 pt-2"><AdminNavList groups={groups} label={labels.navLabel} /></div>
        <div className="border-t border-line/70 p-3">{role}</div>
      </aside>

      <div className="lg:pl-[264px] print:pl-0">
        <header className="sf-glass sticky top-0 z-30 flex h-14 items-center gap-1.5 border-b border-white/70 px-2 print:hidden sm:px-5 lg:h-16 lg:px-8">
          <button type="button" aria-label={labels.menu} onClick={() => dialog.current?.showModal()} className={`${iconButton} lg:hidden`}>
            <AdminIcon name="menu" className="h-6 w-6" />
          </button>
          <Link href="/admin" aria-label={labels.navLabel} className="lg:hidden"><BrandLogo className="h-8 w-auto" /></Link>
          <span className="flex-1" />
          <Link href="/" target="_blank" rel="noopener noreferrer" className={chip}>
            <AdminIcon name="store" className="h-4 w-4 text-primary" />
            <span className="hidden sm:inline">{labels.viewStore}</span>
            <span className="sr-only sm:hidden">{labels.viewStore}</span>
          </Link>
          <div className="lg:hidden">{role}</div>
        </header>
        <main className="mx-auto max-w-[1280px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</main>
      </div>

      <dialog
        ref={dialog}
        data-sheet="start"
        aria-label={labels.navLabel}
        onClick={(event) => {
          const target = event.target as HTMLElement;
          if (target === dialog.current || target.closest("a")) dialog.current?.close();
        }}
        className="sf-sheet m-0 h-full max-h-none w-[86%] max-w-xs overflow-y-auto rounded-r-panel bg-white/80 p-4 backdrop:bg-heading/40 backdrop:backdrop-blur-sm print:hidden"
      >
        <div className="mb-4 flex items-center justify-between">
          <BrandLogo className="h-9 w-auto" />
          <button type="button" aria-label={labels.close} onClick={() => dialog.current?.close()} className={iconButton}>
            <AdminIcon name="close" className="h-6 w-6" />
          </button>
        </div>
        <AdminNavList groups={groups} label={labels.navLabel} />
      </dialog>
    </div>
  );
}
