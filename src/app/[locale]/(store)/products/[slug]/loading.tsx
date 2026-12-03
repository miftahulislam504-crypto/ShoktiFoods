/** Product page shape: big picture on the left, name, price and buttons on the right (stacked on phones). */
export default function Loading() {
  return (
    <div aria-busy="true" className="sf-container skeleton pb-16 pt-4">
      <div className="h-4 w-48 rounded bg-soft" />
      <div className="mt-4 grid gap-6 lg:grid-cols-2 lg:gap-10">
        <div className="aspect-square rounded-card bg-soft" />
        <div className="rounded-card border border-line bg-white p-5 lg:p-8">
          <div className="h-8 w-3/4 rounded bg-soft" />
          <div className="mt-4 h-8 w-32 rounded bg-soft" />
          <div className="mt-6 flex gap-2">
            {[0, 1, 2].map((i) => <div key={i} className="h-11 w-24 rounded-control bg-soft" />)}
          </div>
          <div className="mt-6 h-12 rounded-control bg-soft" />
          <div className="mt-3 h-12 rounded-control bg-soft" />
        </div>
      </div>
    </div>
  );
}
