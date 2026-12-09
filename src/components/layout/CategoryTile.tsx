import Image from "next/image";
import type { CategoryCard } from "@/features/catalog/categories";
import { Link } from "@/i18n/navigation";
import { isWideImage, labelStyle } from "@/lib/category-label";

/**
 * Photo tile with the category name as real text in a pill, so it follows the
 * language toggle. The photo comes from Storage. The wide (honey) tile spans two columns.
 */
export function CategoryTile({ category }: { category: CategoryCard }) {
  const { image, name, labelBox, slug } = category;
  const width = image?.width ?? null;
  const height = image?.height ?? null;
  const wide = isWideImage(width, height);

  return (
    <li className={wide ? "col-span-2" : undefined}>
      <Link href={`/categories/${slug}`} className="sf-lift group relative block overflow-hidden rounded-2xl bg-soft shadow-card ring-1 ring-line [container-type:inline-size]">
        {image && width && height ? (
          <>
            <Image src={image.src} alt="" width={width} height={height}
              sizes={wide ? "(min-width: 1024px) 66vw, 100vw" : "(min-width: 1024px) 33vw, 50vw"}
              className="block h-auto w-full" />
            <span style={labelStyle(labelBox, wide)}
              className="absolute flex items-center justify-center bg-soft/80 text-center backdrop-blur-md font-semibold leading-tight text-heading transition-colors group-hover:bg-primary group-hover:text-white">
              {name}
            </span>
          </>
        ) : (
          <span className="flex aspect-square items-center justify-center px-3 text-center text-xl font-semibold text-heading transition-colors group-hover:bg-primary group-hover:text-white">
            {name}
          </span>
        )}
      </Link>
    </li>
  );
}
