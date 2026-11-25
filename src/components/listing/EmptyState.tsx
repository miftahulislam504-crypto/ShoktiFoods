import type { ReactNode } from "react";

/** Empty list or no search results: a short message and an optional next step. */
export function EmptyState({ title, text, children }: { title: string; text: string; children?: ReactNode }) {
  return (
    <div role="status" className="rounded-card border border-line bg-sage px-5 py-12 text-center">
      <h2 className="text-xl font-semibold text-heading">{title}</h2>
      <p className="mt-2">{text}</p>
      {children ? <div className="mt-5 flex justify-center">{children}</div> : null}
    </div>
  );
}
