import type { ReactNode } from "react";
import { BagIcon } from "@/components/layout/Icons";

/** Empty list or no search results: a soft icon, a short message and an optional next step. */
export function EmptyState({ title, text, children }: { title: string; text: string; children?: ReactNode }) {
  return (
    <div role="status" className="sf-surface px-5 py-14 text-center">
      <span aria-hidden="true" className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-soft text-primary">
        <BagIcon className="h-7 w-7" />
      </span>
      <h2 className="text-xl font-semibold text-heading">{title}</h2>
      <p className="mt-2">{text}</p>
      {children ? <div className="mt-5 flex justify-center">{children}</div> : null}
    </div>
  );
}
