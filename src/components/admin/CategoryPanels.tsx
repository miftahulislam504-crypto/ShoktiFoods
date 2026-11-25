import Image from "next/image";
import { AdminForm } from "@/components/admin/AdminForm";
import { BilingualField } from "@/components/admin/Bilingual";
import { FileField } from "@/components/admin/FileField";
import { Panel, Tag, dangerButton, smallButton } from "@/components/admin/ui";
import { Field } from "@/components/ui/Field";
import { adminT } from "@/features/admin/lang";
import { setCategoryImageAction, setCategoryStatusAction, updateCategoryAction } from "@/features/catalog/admin/category-actions";
import type { AdminCategory } from "@/features/catalog/admin/category-queries";
import { getPublicEnv } from "@/lib/env";
import { mediaPublicUrl } from "@/lib/media";

export async function CategoryStatusPanel({ category }: { category: AdminCategory }) {
  const { t } = await adminT("admin.categories");
  const button = (status: string, label: string, className = smallButton) => (
    <form action={setCategoryStatusAction}>
      <input type="hidden" name="id" value={category.id} />
      <input type="hidden" name="status" value={status} />
      <button type="submit" className={className}>{label}</button>
    </form>
  );
  return (
    <Panel title={t("status")}>
      <p className="mb-3"><Tag tone={category.status === "published" ? "good" : "neutral"}>{t(`statuses.${category.status}`)}</Tag></p>
      <div className="flex flex-wrap gap-2">
        {category.status !== "published" ? button("published", t("publish")) : button("draft", t("unpublish"))}
        {category.status !== "archived" ? button("archived", t("archive"), dangerButton) : null}
      </div>
      <p className="mt-3 text-sm text-muted">{t("statusHint")}</p>
    </Panel>
  );
}

export async function CategoryImagePanel({ category }: { category: AdminCategory }) {
  const { t } = await adminT("admin.categories");
  const { t: tc } = await adminT("admin");
  const base = getPublicEnv().NEXT_PUBLIC_SUPABASE_URL;
  return (
    <Panel title={t("image")}>
      {category.image ? (
        <div className="relative mb-4 aspect-[4/3] w-full max-w-xs overflow-hidden rounded-card bg-soft">
          <Image src={mediaPublicUrl(base, category.image.bucket, category.image.path)} alt={category.image.alt_en} fill sizes="320px" className="object-cover" />
        </div>
      ) : <p className="mb-4 text-sm text-muted">{t("noImage")}</p>}
      <AdminForm action={setCategoryImageAction} submitLabel={t("upload")}>
        <input type="hidden" name="id" value={category.id} />
        <FileField name="file" label={t("chooseImage")} hint={t("imageRules")} required />
        <div className="grid gap-3 sm:grid-cols-2">
          <Field name="alt_en" label={`${t("alt")} (${tc("lang.en")})`} maxLength={200} lang="en" />
          <Field name="alt_bn" label={`${t("alt")} (${tc("lang.bn")})`} maxLength={200} lang="bn" />
        </div>
      </AdminForm>
    </Panel>
  );
}

export async function CategoryDetailsPanel({ category }: { category: AdminCategory }) {
  const { t } = await adminT("admin.categories");
  return (
    <Panel title={t("details")}>
      <AdminForm action={updateCategoryAction}>
        <input type="hidden" name="id" value={category.id} />
        <div>
          <Field name="slug" label={t("slug")} defaultValue={category.slug} required maxLength={80} />
          <p className="mt-1 text-sm text-muted">{t("slugHint")}</p>
        </div>
        <BilingualField name="name" label={t("name")} values={category} required maxLength={80} />
        <BilingualField name="description" label={t("description")} values={category} area rows={3} maxLength={600} />
        <BilingualField name="seo_title" label={t("seoTitle")} values={category} maxLength={70} />
        <BilingualField name="seo_description" label={t("seoDescription")} values={category} area rows={2} maxLength={170} />
        <fieldset className="rounded-control border border-line p-4">
          <legend className="px-1 text-sm font-medium text-heading">{t("labelBox")}</legend>
          <p className="mb-3 text-sm text-muted">{t("labelBoxHint")}</p>
          <div className="grid gap-3 sm:grid-cols-3">
            <Field name="label_left_pct" inputMode="decimal" label={t("labelLeft")} defaultValue={String(category.label_left_pct ?? "")} />
            <Field name="label_top_pct" inputMode="decimal" label={t("labelTop")} defaultValue={String(category.label_top_pct ?? "")} />
            <Field name="label_height_pct" inputMode="decimal" label={t("labelHeight")} defaultValue={String(category.label_height_pct ?? "")} />
          </div>
        </fieldset>
      </AdminForm>
    </Panel>
  );
}
