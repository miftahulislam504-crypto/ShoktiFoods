import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Panel, PageHeader, smallButton } from "@/components/admin/ui";
import { adminT } from "@/features/admin/lang";
import { isUuid } from "@/features/cart/cookie";
import { getAdminProduct } from "@/features/catalog/admin/queries";
import { getPublicEnv } from "@/lib/env";
import { formatTaka } from "@/lib/format";
import { mediaPublicUrl } from "@/lib/media";

const FIELDS = ["summary", "description", "origin", "ingredients", "storage"] as const;

/**
 * What the product will show in each language. A block with no text in a
 * language is not drawn on the store (there is no fallback to the other
 * language), so it is marked "hidden" here.
 */
export default async function ProductPreviewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!isUuid(id)) notFound();
  const { t, locale } = await adminT("admin.products");
  const product = await getAdminProduct(id);
  if (!product) notFound();
  const r = product.row;
  const base = getPublicEnv().NEXT_PUBLIC_SUPABASE_URL;
  const first = product.images[0];

  return (
    <>
      <PageHeader title={t("previewTitle")}>
        <Link className={smallButton} href={`/admin/products/${r.id}`}>{t("backToProduct")}</Link>
      </PageHeader>
      <p className="mb-5 text-sm text-muted">{t("previewHint", { status: t(`status.${r.status}`) })}</p>
      <div className="grid gap-6 lg:grid-cols-2">
        {(["en", "bn"] as const).map((lang) => (
          <Panel key={lang} title={lang === "en" ? "English (/en)" : "বাংলা (/bn)"}>
            {first ? (
              <div className="relative mb-4 aspect-square w-full max-w-xs overflow-hidden rounded-card bg-soft">
                <Image src={mediaPublicUrl(base, first.media.bucket, first.media.path)} alt={String(lang === "bn" ? first.media.alt_bn : first.media.alt_en)} fill sizes="320px" className="object-cover" />
              </div>
            ) : <p className="mb-4 text-sm text-error">{t("check.noImage")}</p>}
            <h2 className="text-xl font-semibold text-heading" lang={lang}>{String(r[`name_${lang}`])}</h2>
            <ul className="mt-2 space-y-1 text-[15px]">
              {product.variants.filter((v) => v.is_active).map((v) => (
                <li key={v.id}>{String(v[`label_${lang}`])} &middot; {formatTaka(v.price_minor, locale)}{v.compare_at_minor ? <s className="ml-2 text-muted">{formatTaka(v.compare_at_minor, locale)}</s> : null}</li>
              ))}
            </ul>
            <dl className="mt-4 space-y-3">
              {FIELDS.map((field) => {
                const value = String(r[`${field}_${lang}`] ?? "").trim();
                return (
                  <div key={field}>
                    <dt className="text-sm font-medium text-muted">{t(field)}</dt>
                    <dd lang={lang} className={value ? "whitespace-pre-line" : "text-error"}>{value || t("hiddenBlock")}</dd>
                  </div>
                );
              })}
              <div>
                <dt className="text-sm font-medium text-muted">{t("seoTitle")} / {t("seoDescription")}</dt>
                <dd lang={lang}>{String(r[`seo_title_${lang}`] ?? "") || "-"} <span className="block text-sm text-muted">{String(r[`seo_description_${lang}`] ?? "") || "-"}</span></dd>
              </div>
            </dl>
          </Panel>
        ))}
      </div>
    </>
  );
}
