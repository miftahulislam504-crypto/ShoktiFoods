import { notFound } from "next/navigation";
import { AdminForm } from "@/components/admin/AdminForm";
import { BilingualField } from "@/components/admin/Bilingual";
import { Notice, PageHeader, Panel, Tag, dangerButton, smallButton } from "@/components/admin/ui";
import { Field } from "@/components/ui/Field";
import { adminT } from "@/features/admin/lang";
import { isUuid } from "@/features/cart/cookie";
import { setPageStatusAction, updatePageAction } from "@/features/content/admin/page-actions";
import { getAdminPage } from "@/features/content/admin/queries";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string; error?: string }> };

export default async function EditPageScreen({ params, searchParams }: Props) {
  const { id } = await params;
  if (!isUuid(id)) notFound();
  const sp = await searchParams;
  const { t, locale } = await adminT("admin.pages");
  const page = await getAdminPage(id);
  if (!page) notFound();
  const missing = (["bn", "en"] as const).filter((l) => !String(page[`body_${l}`] ?? "").trim());

  const button = (status: string, label: string, className = smallButton) => (
    <form action={setPageStatusAction}>
      <input type="hidden" name="id" value={page.id} />
      <input type="hidden" name="status" value={status} />
      <button type="submit" className={className}>{label}</button>
    </form>
  );

  return (
    <>
      <PageHeader title={locale === "bn" ? page.title_bn : page.title_en} />
      <Notice saved={sp.saved} error={sp.error} />
      <div className="space-y-6">
        <Panel title={t("status")}>
          <p className="mb-3"><Tag tone={page.status === "published" ? "good" : "neutral"}>{t(`statuses.${page.status}`)}</Tag></p>
          {missing.map((l) => <p key={l} className="mb-2 text-sm text-error">{t("bodyMissing", { language: t(`lang.${l}`) })}</p>)}
          <div className="flex flex-wrap gap-2">
            {page.status !== "published" ? button("published", t("publish")) : button("draft", t("unpublish"))}
            {page.status !== "archived" ? button("archived", t("archive"), dangerButton) : null}
            {page.status === "published" ? <a className={smallButton} href={`/${locale}/pages/${page.slug}`} target="_blank" rel="noreferrer">{t("viewOnStore")}</a> : null}
          </div>
        </Panel>
        <Panel title={t("content")}>
          <AdminForm action={updatePageAction}>
            <input type="hidden" name="id" value={page.id} />
            <div>
              <Field name="slug" label={t("slug")} defaultValue={page.slug} required maxLength={80} />
              <p className="mt-1 text-sm text-muted">{t("slugHint")}</p>
            </div>
            <BilingualField name="title" label={t("pageTitle")} values={page} required maxLength={120} />
            <p className="text-sm text-muted">{t("markdownHint")}</p>
            <BilingualField name="body" label={t("body")} values={page} area rows={16} maxLength={30000} />
            <BilingualField name="seo_description" label={t("seoDescription")} values={page} area rows={2} maxLength={170} />
          </AdminForm>
        </Panel>
      </div>
    </>
  );
}
