"use client";

import { useRef, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { CloseIcon, FilterIcon } from "@/components/layout/Icons";

/** Filter button and bottom sheet for screens below 1024 px (native <dialog>). On larger screens the sidebar is used instead. */
export function FilterSheet({ children }: { children: ReactNode }) {
  const t = useTranslations("listing");
  const common = useTranslations("common");
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <div className="lg:hidden">
      <button type="button" onClick={() => dialog.current?.showModal()}
        className="inline-flex min-h-11 items-center gap-2 rounded-control border border-primary bg-white px-4 text-[15px] font-medium text-primary transition-colors hover:bg-soft">
        <FilterIcon className="h-5 w-5" />
        {t("filterButton")}
      </button>
      <dialog ref={dialog} aria-label={t("filterTitle")}
        onClick={(event) => { if (event.target === dialog.current) dialog.current?.close(); }}
        className="m-0 mt-auto max-h-[85vh] w-full max-w-none overflow-y-auto rounded-t-card bg-white p-5 backdrop:bg-black/40">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-heading">{t("filterTitle")}</h2>
          <button type="button" aria-label={common("close")} onClick={() => dialog.current?.close()}
            className="inline-flex h-11 w-11 items-center justify-center text-heading">
            <CloseIcon />
          </button>
        </div>
        {children}
      </dialog>
    </div>
  );
}
