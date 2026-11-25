import Image from "next/image";
import { AdminForm } from "@/components/admin/AdminForm";
import { BilingualField, CheckField } from "@/components/admin/Bilingual";
import { FileField } from "@/components/admin/FileField";
import { Panel } from "@/components/admin/ui";
import { Field } from "@/components/ui/Field";
import { adminT } from "@/features/admin/lang";
import { saveAnnouncementAction, saveBrandStoryAction, setBrandStoryImageAction } from "@/features/content/admin/settings-actions";
import { getPublicEnv } from "@/lib/env";
import { mediaPublicUrl } from "@/lib/media";
import { createClient } from "@/lib/supabase/server";

type Value = Record<string, unknown>;

/** The strip above the header. Managers and the Owner can edit it. */
export async function AnnouncementPanel({ value }: { value: Value }) {
  const { t } = await adminT("admin.settings");
  return (
    <Panel title={t("announcement")}>
      <AdminForm action={saveAnnouncementAction}>
        <CheckField name="enabled" label={t("showStrip")} checked={value.enabled === true} />
        <BilingualField name="text" label={t("stripText")} values={value} maxLength={160} />
      </AdminForm>
    </Panel>
  );
}

/** The home page story block. It is hidden on the store until it has a title and text in the page language. */
export async function BrandStoryPanel({ value }: { value: Value }) {
  const { t } = await adminT("admin.settings");
  const { t: tc } = await adminT("admin");
  type StoryImage = { bucket: string; path: string; alt_en: string };
  let image: StoryImage | null = null;
  if (typeof value.media_id === "string") {
    const { data } = await (await createClient()).from("media_assets").select("bucket, path, alt_en").eq("id", value.media_id).maybeSingle();
    image = data as StoryImage | null;
  }
  const base = getPublicEnv().NEXT_PUBLIC_SUPABASE_URL;
  return (
    <Panel title={t("brandStory")}>
      <p className="mb-4 text-sm text-muted">{t("brandStoryHint")}</p>
      <AdminForm action={saveBrandStoryAction}>
        <BilingualField name="title" label={t("storyTitle")} values={value} maxLength={120} />
        <BilingualField name="body" label={t("storyBody")} values={value} area rows={6} maxLength={2000} />
      </AdminForm>
      <div className="mt-5 border-t border-line pt-5">
        {image ? (
          <div className="relative mb-4 aspect-[4/3] w-full max-w-xs overflow-hidden rounded-card bg-soft">
            <Image src={mediaPublicUrl(base, image.bucket, image.path)} alt={image.alt_en} fill sizes="320px" className="object-cover" />
          </div>
        ) : null}
        <AdminForm action={setBrandStoryImageAction} submitLabel={t("uploadImage")}>
          <FileField name="file" label={t("storyImage")} hint={t("imageRules")} required />
          <div className="grid gap-3 sm:grid-cols-2">
            <Field name="alt_en" label={`${tc("altText")} (${tc("lang.en")})`} maxLength={200} lang="en" />
            <Field name="alt_bn" label={`${tc("altText")} (${tc("lang.bn")})`} maxLength={200} lang="bn" />
          </div>
        </AdminForm>
      </div>
    </Panel>
  );
}
