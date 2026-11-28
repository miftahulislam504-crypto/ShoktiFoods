/**
 * Shown the instant a page is tapped, while the server prepares it. Because this file exists, the browser can
 * also fetch this shell ahead of time, so moving between pages feels immediate. Shop, search, categories and
 * products have their own shapes next to their pages.
 */
export default function Loading() {
  return (
    <div aria-busy="true" className="skeleton mx-auto max-w-[1200px] px-4 pb-16 pt-6 lg:px-8">
      <div className="h-4 w-40 rounded bg-soft" />
      <div className="mt-4 h-9 w-64 rounded bg-soft" />
      <div className="mt-8 h-40 rounded-card bg-soft" />
      <div className="mt-4 h-24 rounded-card bg-soft" />
    </div>
  );
}
