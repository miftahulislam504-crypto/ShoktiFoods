import Image from "next/image";
import type { CategoryCard } from "@/features/catalog/categories";
import { Link } from "@/i18n/navigation";
import { isWideImage } from "@/lib/category-label";

/**
 * One square photo per category with its name in small type underneath, in a row that scrolls sideways.
 * The supplied photos have a retouched patch in their top right corner (where a name used to be), so the
 * square shows the lower middle of the photo (the wide honey photo: its left half) and the patch stays out of view.
 */
export function CategoryScroller({ categories }: { categories: CategoryCard[] }) {
  return (
    <ul className="no-scrollbar -mx-5 flex snap-x gap-3 overflow-x-auto px-5 pb-1 lg:mx-0 lg:gap-5 lg:px-0">
      {categories.map(({ slug, name, image }) => {
        const wide = isWideImage(image?.width ?? null, image?.height ?? null);
        return (
          <li key={slug} className="w-[88px] flex-none snap-start sm:w-28 lg:w-36">
            <Link href={`/categories/${slug}`} className="group block">
              <span className="relative block aspect-square overflow-hidden rounded-card bg-soft ring-1 ring-line transition-shadow group-hover:ring-2 group-hover:ring-primary">
                {image ? (
                  <Image src={image.src} alt="" fill sizes="(min-width: 1024px) 144px, 112px"
                    className={`object-cover ${wide ? "object-[25%_50%]" : "origin-bottom scale-[1.35] object-bottom"}`} />
                ) : null}
              </span>
              <span className="mt-2 block text-center text-[13px] leading-tight text-heading group-hover:text-primary lg:text-sm">{name}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
