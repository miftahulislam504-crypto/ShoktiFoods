/** Grey placeholder shown while a list page loads. The shapes match the real cards, so nothing jumps. */
export function ListingSkeleton() {
  return (
    <div aria-busy="true" className="mx-auto max-w-[1200px] animate-pulse px-5 pb-16 pt-6 lg:px-8">
      <div className="h-4 w-40 rounded bg-soft" />
      <div className="mt-4 h-9 w-56 rounded bg-soft" />
      <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5 lg:grid-cols-4">
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} className="rounded-card border border-line p-3">
            <div className="aspect-square rounded-card bg-soft" />
            <div className="mt-3 h-5 w-3/4 rounded bg-soft" />
            <div className="mt-2 h-4 w-1/3 rounded bg-soft" />
            <div className="mt-4 h-11 rounded-control bg-soft" />
          </div>
        ))}
      </div>
    </div>
  );
}
