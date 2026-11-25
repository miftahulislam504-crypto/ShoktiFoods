/**
 * Moves the item with `id` one step up or down and returns every row whose
 * sort_order must change (rows are renumbered 1..n so ties never survive).
 * Returns an empty list when the move is not possible.
 */
export function moveItem(ids: string[], id: string, direction: "up" | "down"): { id: string; sort_order: number }[] {
  const from = ids.indexOf(id);
  const to = direction === "up" ? from - 1 : from + 1;
  if (from < 0 || to < 0 || to >= ids.length) return [];
  const next = [...ids];
  [next[from], next[to]] = [next[to], next[from]];
  return next.map((value, index) => ({ id: value, sort_order: index + 1 }));
}
