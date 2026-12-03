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
      <h2 className="mb-2 text-base font-semibold text-heading">{t("categoryTitle")}</h2>
      <ul className="space-y-0.5">
        {items.map((item) => (
          <li key={item.href}>
            <Link href={item.href} aria-current={item.active ? "page" : undefined}
              className={`relative inline-flex min-h-11 w-full items-center rounded-control px-3 transition-colors hover:bg-soft ${
                item.active ? "bg-soft font-semibold text-primary before:absolute before:inset-y-2.5 before:left-0 before:w-1 before:rounded-full before:bg-primary" : "text-body hover:text-primary"
              }`}>
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
