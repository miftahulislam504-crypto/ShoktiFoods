import Image from "next/image";
import { AdminForm } from "@/components/admin/AdminForm";
import { FileField } from "@/components/admin/FileField";
import { Panel, dangerButton, smallButton } from "@/components/admin/ui";
import { Field } from "@/components/ui/Field";
import { adminT } from "@/features/admin/lang";
import { addProductImageAction, moveProductImageAction, removeProductImageAction, updateImageAltAction } from "@/features/catalog/admin/image-actions";
import type { AdminProduct } from "@/features/catalog/admin/queries";
import { getPublicEnv } from "@/lib/env";
import { mediaPublicUrl } from "@/lib/media";

/** Gallery: upload, order (the first image leads on cards), alt text and removal. */
export async function ImagesPanel({ product }: { product: AdminProduct }) {
  const { t } = await adminT("admin.products");
  const { t: tc } = await adminT("admin");
  const base = getPublicEnv().NEXT_PUBLIC_SUPABASE_URL;
  const productId = product.row.id;
  const hidden = (id: string) => (
    <>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="product_id" value={productId} />
    </>
  );
  return (
    <Panel title={t("images")}>
      <p className="mb-4 text-sm text-muted">{t("imagesHint")}</p>
      <ul className="space-y-4">
        {product.images.map((img, index) => (
          <li key={img.id} className="flex flex-col gap-3 rounded-control border border-line p-4 sm:flex-row">
            <div className="relative h-28 w-28 shrink-0 overflow-hidden rounded-control bg-soft">
              <Image src={mediaPublicUrl(base, img.media.bucket, img.media.path)} alt={img.media.alt_en || ""} fill sizes="112px" className="object-cover" />
            </div>
            <div className="min-w-0 flex-1 space-y-3">
              <AdminForm action={updateImageAltAction} submitLabel={t("saveAlt")} className="space-y-3">
                <input type="hidden" name="media_id" value={img.media.id} />
                <div className="grid gap-3 sm:grid-cols-2">
                  <Field name="alt_en" label={`${t("alt")} (${tc("lang.en")})`} defaultValue={img.media.alt_en} maxLength={200} lang="en" />
                  <Field name="alt_bn" label={`${t("alt")} (${tc("lang.bn")})`} defaultValue={img.media.alt_bn} maxLength={200} lang="bn" />
                </div>
              </AdminForm>
              <div className="flex flex-wrap gap-2">
                {index > 0 ? (
                  <form action={moveProductImageAction}>{hidden(img.id)}<input type="hidden" name="direction" value="up" /><button className={smallButton} type="submit">{t("moveUp")}</button></form>
                ) : null}
                {index < product.images.length - 1 ? (
                  <form action={moveProductImageAction}>{hidden(img.id)}<input type="hidden" name="direction" value="down" /><button className={smallButton} type="submit">{t("moveDown")}</button></form>
                ) : null}
                <form action={removeProductImageAction}>{hidden(img.id)}<button className={dangerButton} type="submit">{t("removeImage")}</button></form>
              </div>
            </div>
          </li>
        ))}
      </ul>
      <div className="mt-4 rounded-control border border-dashed border-line p-4">
        <AdminForm action={addProductImageAction} submitLabel={t("upload")}>
          <input type="hidden" name="product_id" value={productId} />
          <FileField name="file" label={t("chooseImage")} hint={t("imageRules")} required />
          <div className="grid gap-3 sm:grid-cols-2">
            <Field name="alt_en" label={`${t("alt")} (${tc("lang.en")})`} maxLength={200} lang="en" />
            <Field name="alt_bn" label={`${t("alt")} (${tc("lang.bn")})`} maxLength={200} lang="bn" />
          </div>
        </AdminForm>
      </div>
    </Panel>
  );
}
