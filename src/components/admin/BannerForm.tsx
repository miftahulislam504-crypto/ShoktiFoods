import Image from "next/image";
import { AdminForm } from "@/components/admin/AdminForm";
import { BilingualField } from "@/components/admin/Bilingual";
import { FileField } from "@/components/admin/FileField";
import { Field } from "@/components/ui/Field";
import { SelectField } from "@/components/ui/FieldControls";
import { adminT } from "@/features/admin/lang";
import { toDhakaInput } from "@/features/admin/datetime";
import { PUBLISH_STATUSES } from "@/features/catalog/admin/queries";
import { createBannerAction, updateBannerAction } from "@/features/content/admin/banner-actions";
import type { AdminBanner } from "@/features/content/admin/queries";
import { BANNER_PLACEMENTS } from "@/features/content/admin/schemas";
import { getPublicEnv } from "@/lib/env";
import { mediaPublicUrl } from "@/lib/media";

/** Add (no `banner`) or edit a home page banner. A published banner shows only between its start and end times (Dhaka time). */
export async function BannerForm({ banner }: { banner?: AdminBanner }) {
  const { t } = await adminT("admin.banners");
  const { t: tc } = await adminT("admin");
  const base = getPublicEnv().NEXT_PUBLIC_SUPABASE_URL;
  return (
    <AdminForm action={banner ? updateBannerAction : createBannerAction} submitLabel={banner ? t("save") : t("create")}>
      {banner ? <input type="hidden" name="id" value={banner.id} /> : null}
      {banner?.media ? (
        <div className="relative aspect-[16/7] w-full max-w-md overflow-hidden rounded-card bg-soft">
          <Image src={mediaPublicUrl(base, banner.media.bucket, banner.media.path)} alt={banner.media.alt_en} fill sizes="448px" className="object-cover" />
        </div>
      ) : null}
      <FileField name="file" label={banner ? t("replaceImage") : t("chooseImage")} hint={t("imageRules")} required={!banner} />
      <div className="grid gap-3 sm:grid-cols-2">
        <Field name="alt_en" label={`${t("alt")} (${tc("lang.en")})`} maxLength={200} lang="en" />
        <Field name="alt_bn" label={`${t("alt")} (${tc("lang.bn")})`} maxLength={200} lang="bn" />
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <SelectField name="placement" label={t("placement")} placeholder={t("choose")} required defaultValue={banner?.placement ?? ""}
          options={BANNER_PLACEMENTS.map((p) => ({ value: p, label: t(`placements.${p}`) }))} />
        <SelectField name="status" label={t("status")} placeholder={t("choose")} required defaultValue={banner?.status ?? "draft"}
          options={PUBLISH_STATUSES.map((s) => ({ value: s, label: t(`statuses.${s}`) }))} />
        <Field name="sort_order" type="number" label={t("sortOrder")} defaultValue={banner?.sort_order ?? 0} required />
      </div>
      <p className="text-sm text-muted">{t("popupHint")}</p>
      <BilingualField name="title" label={t("bannerTitle")} values={banner} maxLength={120} />
      <Field name="link_url" label={t("link")} defaultValue={banner?.link_url ?? ""} maxLength={300} placeholder="/bn/categories/honey" />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field name="starts_at" type="datetime-local" label={t("startsAt")} defaultValue={toDhakaInput(banner?.starts_at)} />
        <Field name="ends_at" type="datetime-local" label={t("endsAt")} defaultValue={toDhakaInput(banner?.ends_at)} />
      </div>
      <p className="text-sm text-muted">{t("scheduleHint")}</p>
    </AdminForm>
  );
}
