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
    <ul className="no-scrollbar -mx-2.5 flex scroll-px-2.5 snap-x gap-2.5 overflow-x-auto scroll-smooth px-2.5 pb-2 lg:scroll-px-0 lg:mx-0 lg:gap-4 lg:px-0">
      {categories.map(({ slug, name, image }) => {
        const wide = isWideImage(image?.width ?? null, image?.height ?? null);
        return (
          <li key={slug} className="w-[78px] flex-none snap-start sm:w-[88px] lg:w-28">
            <Link href={`/categories/${slug}`} className="group block">
              <span className="relative block aspect-square overflow-hidden shine rounded-2xl bg-soft shadow-[0_2px_10px_rgba(31,90,61,0.12)] ring-1 ring-line/70 transition duration-300 ease-out group-hover:shadow-[0_8px_22px_rgba(28,35,31,0.14)] group-hover:ring-primary/60 group-active:scale-[0.97]">
                {image ? (
                  <FadeImage src={image.src} alt="" fill sizes="(min-width: 1024px) 112px, 88px"
                    className={`object-cover ${wide ? "object-[25%_50%]" : "origin-bottom scale-[1.35] object-bottom"}`} />
                ) : null}
              </span>
              <span className="mt-2 block text-center text-xs font-normal leading-tight text-heading transition-colors group-hover:text-primary lg:text-sm">{name}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
