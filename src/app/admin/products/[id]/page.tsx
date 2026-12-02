import { notFound } from "next/navigation";
import { AiSeoNote } from "@/components/admin/product/AiSeoNote";
import { AttributesPanel } from "@/components/admin/product/AttributesPanel";
import { ImagesPanel } from "@/components/admin/product/ImagesPanel";
import { ProductDetailsForm } from "@/components/admin/product/ProductDetailsForm";
import { StatusPanel } from "@/components/admin/product/StatusPanel";
import { VariantsPanel } from "@/components/admin/product/VariantsPanel";
import { Notice, PageHeader, Panel } from "@/components/admin/ui";
import { adminT } from "@/features/admin/lang";
import { getAdminProduct, listCategoryOptions } from "@/features/catalog/admin/queries";
import { isUuid } from "@/features/cart/cookie";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string; error?: string }> };

export default async function EditProductPage({ params, searchParams }: Props) {
  const { id } = await params;
  if (!isUuid(id)) notFound();
  const sp = await searchParams;
  const { t, locale } = await adminT("admin.products");
  const [product, categories] = await Promise.all([getAdminProduct(id), listCategoryOptions()]);
  if (!product) notFound();
  const name = String(product.row[locale === "bn" ? "name_bn" : "name_en"]);

  return (
    <>
      <PageHeader title={name} />
      <Notice saved={sp.saved} error={sp.error} />
      <div className="space-y-6">
        <StatusPanel product={product} />
        <AiSeoNote productId={product.row.id} row={product.row} />
        <Panel title={t("details")}><ProductDetailsForm product={product} categories={categories} /></Panel>
        <VariantsPanel product={product} />
        <ImagesPanel product={product} />
        <AttributesPanel product={product} />
      </div>
    </>
  );
}
