import { useTranslations } from "next-intl";
import type { CategoryCard } from "@/features/catalog/categories";
import { Link } from "@/i18n/navigation";

/** Category links for the filter panel. Categories are separate pages (clean, indexable URLs), not query filters. */
export function CategoryNav({ categories, activeSlug }: { categories: CategoryCard[]; activeSlug?: string }) {
  const t = useTranslations("listing");
  const items = [{ href: "/shop", label: t("allProducts"), active: !activeSlug },
    ...categories.map((c) => ({ href: `/categories/${c.slug}`, label: c.name, active: c.slug === activeSlug }))];
  return (
    <nav aria-label={t("categoryTitle")} className="mb-5">
      <h2 className="mb-1 text-base font-semibold text-heading">{t("categoryTitle")}</h2>
      <ul>
        {items.map((item) => (
          <li key={item.href}>
            <Link href={item.href} aria-current={item.active ? "page" : undefined}
              className={`inline-flex min-h-11 w-full items-center rounded-control px-2 transition-colors hover:bg-sage ${
                item.active ? "bg-soft font-medium text-heading" : "text-body"
              }`}>
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
