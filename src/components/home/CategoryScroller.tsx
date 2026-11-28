import { FadeImage } from "@/components/ui/FadeImage";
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
    <ul className="no-scrollbar -mx-4 flex scroll-px-4 snap-x gap-2.5 overflow-x-auto scroll-smooth px-4 pb-2 lg:scroll-px-0 lg:mx-0 lg:gap-5 lg:px-0">
      {categories.map(({ slug, name, image }) => {
        const wide = isWideImage(image?.width ?? null, image?.height ?? null);
        return (
          <li key={slug} className="w-[84px] flex-none snap-start sm:w-24 lg:w-32">
            <Link href={`/categories/${slug}`} className="group block">
              <span className="relative block aspect-square overflow-hidden rounded-[18px] bg-soft shadow-[0_3px_14px_rgba(28,35,31,0.08)] ring-1 ring-line/70 transition duration-300 ease-out group-hover:shadow-[0_8px_22px_rgba(28,35,31,0.14)] group-hover:ring-primary/60 group-active:scale-[0.97]">
                {image ? (
                  <FadeImage src={image.src} alt="" fill sizes="(min-width: 1024px) 128px, 96px"
                    className={`object-cover ${wide ? "object-[25%_50%]" : "origin-bottom scale-[1.35] object-bottom"}`} />
                ) : null}
              </span>
              <span className="mt-2 block text-center text-xs font-medium leading-tight text-heading transition-colors group-hover:text-primary lg:text-sm">{name}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
