import { AdminForm } from "@/components/admin/AdminForm";
import { BilingualField, CheckField } from "@/components/admin/Bilingual";
import { Field } from "@/components/ui/Field";
import { SelectField } from "@/components/ui/FieldControls";
import { adminT } from "@/features/admin/lang";
import { updateProductAction } from "@/features/catalog/admin/product-actions";
import type { AdminProduct, CategoryOption } from "@/features/catalog/admin/queries";

/** Names, descriptions, origin, storage and SEO text in both languages. A language left empty hides that block on the store. */
export async function ProductDetailsForm({ product, categories }: { product: AdminProduct; categories: CategoryOption[] }) {
  const { t, locale } = await adminT("admin.products");
  const r = product.row;
  return (
    <AdminForm action={updateProductAction}>
      <input type="hidden" name="id" value={r.id} />
      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <Field name="slug" label={t("slug")} defaultValue={r.slug} required maxLength={80} />
          <p className="mt-1 text-sm text-muted">{t("slugHint")}</p>
        </div>
        <SelectField name="category_id" label={t("category")} placeholder={t("chooseCategory")} defaultValue={r.category_id} required
          options={categories.map((c) => ({ value: c.id, label: locale === "bn" ? c.nameBn : c.nameEn }))} />
        <Field name="sort_order" type="number" label={t("sortOrder")} defaultValue={r.sort_order} required />
      </div>
      <BilingualField name="name" label={t("name")} values={r} required maxLength={120} />
      <BilingualField name="summary" label={t("summary")} values={r} area rows={2} maxLength={300} />
      <BilingualField name="description" label={t("description")} values={r} area rows={6} maxLength={5000} />
      <BilingualField name="origin" label={t("origin")} values={r} maxLength={300} />
      <BilingualField name="ingredients" label={t("ingredients")} values={r} area rows={2} maxLength={1000} />
      <BilingualField name="storage" label={t("storage")} values={r} area rows={2} maxLength={500} />
      <BilingualField name="seo_title" label={t("seoTitle")} values={r} maxLength={70} />
      <BilingualField name="seo_description" label={t("seoDescription")} values={r} area rows={2} maxLength={170} />
      <div>
        <Field name="search_keywords" label={t("searchKeywords")} defaultValue={String(r.search_keywords ?? "")} maxLength={400} />
        <p className="mt-1 text-sm text-muted">{t("searchKeywordsHint")}</p>
      </div>
      <CheckField name="is_featured" label={t("featured")} checked={r.is_featured} />
    </AdminForm>
  );
}
