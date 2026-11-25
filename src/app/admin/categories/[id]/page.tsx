import { notFound } from "next/navigation";
import { CategoryDetailsPanel, CategoryImagePanel, CategoryStatusPanel } from "@/components/admin/CategoryPanels";
import { Notice, PageHeader } from "@/components/admin/ui";
import { adminT } from "@/features/admin/lang";
import { isUuid } from "@/features/cart/cookie";
import { getAdminCategory } from "@/features/catalog/admin/category-queries";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string; error?: string }> };

export default async function EditCategoryPage({ params, searchParams }: Props) {
  const { id } = await params;
  if (!isUuid(id)) notFound();
  const sp = await searchParams;
  const { locale } = await adminT("admin.categories");
  const category = await getAdminCategory(id);
  if (!category) notFound();
  return (
    <>
      <PageHeader title={locale === "bn" ? category.name_bn : category.name_en} />
      <Notice saved={sp.saved} error={sp.error} />
      <div className="space-y-6">
        <CategoryStatusPanel category={category} />
        <CategoryImagePanel category={category} />
        <CategoryDetailsPanel category={category} />
      </div>
    </>
  );
}
