import { Panel } from "@/components/admin/ui";
import { adminT } from "@/features/admin/lang";
import type { AdminProduct } from "@/features/catalog/admin/queries";
import { VariantForm } from "./VariantForm";

export async function VariantsPanel({ product }: { product: AdminProduct }) {
  const { t } = await adminT("admin.products");
  return (
    <Panel title={t("variants")}>
      <p className="mb-4 text-sm text-muted">{t("variantsHint")}</p>
      <div className="space-y-4">
        {product.variants.map((variant) => (
          <div key={variant.id} className="rounded-control border border-line p-4">
            <VariantForm productId={product.row.id} variant={variant} />
          </div>
        ))}
      </div>
      <details className="mt-4" open={product.variants.length === 0}>
        <summary className="min-h-11 cursor-pointer py-2 font-medium text-primary">{t("newVariant")}</summary>
        <div className="mt-2 rounded-control border border-dashed border-line p-4">
          <VariantForm productId={product.row.id} />
        </div>
      </details>
    </Panel>
  );
}
