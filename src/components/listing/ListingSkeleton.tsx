/** Placeholder shown while a list page loads. The shapes match the real cards, so nothing jumps. */
export function ListingSkeleton() {
  return (
    <div aria-busy="true" className="sf-container skeleton pb-16 pt-6">
      <div className="h-4 w-40 rounded bg-soft" />
      <div className="mt-4 h-32 rounded-panel bg-soft" />
      <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 lg:grid-cols-4 lg:gap-5">
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} className="rounded-card border border-line bg-white p-3">
            <div className="aspect-square rounded-xl bg-soft" />
            <div className="mt-3 h-5 w-3/4 rounded bg-soft" />
            <div className="mt-2 h-4 w-1/3 rounded bg-soft" />
            <div className="mt-4 h-11 rounded-control bg-soft" />
          </div>
        ))}
      </div>
    </div>
  );
}
