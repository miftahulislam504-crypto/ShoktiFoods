import { FadeImage } from "@/components/ui/FadeImage";
import type { CategoryCard } from "@/features/catalog/categories";
import { Link } from "@/i18n/navigation";
import { isWideImage } from "@/lib/category-label";

/**
 * One square photo per category with its name underneath. On phones and tablets it is a row that scrolls sideways;
 * from 1024 px the categories share the width in equal columns.
 * The supplied photos have a retouched patch in their top right corner (where a name used to be), so the
 * square shows the lower middle of the photo (the wide honey photo: its left half) and the patch stays out of view.
 */
export function CategoryScroller({ categories }: { categories: CategoryCard[] }) {
  return (
    <ul className="no-scrollbar -mx-4 flex scroll-px-4 snap-x gap-3 overflow-x-auto scroll-smooth px-4 pb-3 sm:-mx-6 sm:scroll-px-6 sm:px-6 lg:mx-0 lg:grid lg:auto-cols-fr lg:grid-flow-col lg:gap-5 lg:overflow-visible lg:px-0">
      {categories.map(({ slug, name, image }) => {
        const wide = isWideImage(image?.width ?? null, image?.height ?? null);
        return (
          <li key={slug} className="w-[108px] flex-none snap-start sm:w-[124px] lg:w-auto">
            <Link href={`/categories/${slug}`} className="group block text-center">
              <span className="sf-lift relative block aspect-square overflow-hidden rounded-2xl bg-soft shadow-card ring-1 ring-line transition duration-300 ease-out group-hover:ring-primary/50 group-active:scale-[0.97]">
                {image ? (
                  <FadeImage src={image.src} alt="" fill sizes="(min-width: 1024px) 220px, 124px"
                    className={`object-cover ${wide ? "object-[25%_50%]" : "origin-bottom scale-[1.35] object-bottom"}`} />
                ) : null}
              </span>
              <span className="mt-2.5 block text-[13px] font-medium leading-tight text-heading transition-colors group-hover:text-primary lg:text-[15px]">{name}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
