import { CategoryTile } from "@/components/layout/CategoryTile";
import type { CategoryCard } from "@/features/catalog/categories";

/** Category tiles: 2 columns on phones (honey full width), 3 columns from 1024 px (honey spans two). */
export function CategoryGrid({ categories }: { categories: CategoryCard[] }) {
  return (
    <ul className="grid grid-cols-2 gap-3 lg:grid-cols-3 lg:gap-5">
      {categories.map((category) => (
        <CategoryTile key={category.slug} category={category} />
      ))}
    </ul>
  );
}
