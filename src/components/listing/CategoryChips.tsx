import { useTranslations } from "next-intl";
import type { CategoryCard } from "@/features/catalog/categories";
import { Link } from "@/i18n/navigation";

/**
 * Row of category pills for phones and tablets, so the current category is visible without opening the filter sheet.
 * Scrolls sideways. Categories are separate pages, so each pill is a plain link.
 */
export function CategoryChips({ categories, activeSlug }: { categories: CategoryCard[]; activeSlug?: string }) {
  const t = useTranslations("listing");
  const items = [{ href: "/shop", label: t("allProducts"), active: !activeSlug },
    ...categories.map((c) => ({ href: `/categories/${c.slug}`, label: c.name, active: c.slug === activeSlug }))];
  return (
    <nav aria-label={t("categoryTitle")} className="lg:hidden">
      <ul className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:-mx-6 sm:px-6">
        {items.map((item) => (
          <li key={item.href} className="flex-none">
            <Link href={item.href} aria-current={item.active ? "page" : undefined}
              className={`inline-flex min-h-11 items-center rounded-full border px-4 text-[15px] transition-colors ${
                item.active ? "border-primary bg-primary font-medium text-white" : "border-line bg-white text-heading hover:border-primary hover:text-primary"
              }`}>
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
