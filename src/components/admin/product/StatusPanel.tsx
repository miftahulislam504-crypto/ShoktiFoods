import Link from "next/link";
import { Panel, Tag, dangerButton, smallButton } from "@/components/admin/ui";
import { adminT } from "@/features/admin/lang";
import type { AdminProduct } from "@/features/catalog/admin/queries";
import { setProductStatusAction } from "@/features/catalog/admin/product-actions";
import { publishChecks } from "@/features/catalog/admin/readiness";

/** Status, what is still missing before publishing, and the publish / draft / archive buttons. */
export async function StatusPanel({ product }: { product: AdminProduct }) {
  const { t, locale } = await adminT("admin.products");
  const r = product.row;
  const checks = publishChecks({ activeVariants: product.variants.filter((v) => v.is_active).length, images: product.images.length, text: r });
  const button = (status: string, label: string, className = smallButton, disabled = false) => (
    <form action={setProductStatusAction}>
      <input type="hidden" name="id" value={r.id} />
      <input type="hidden" name="status" value={status} />
      <button type="submit" disabled={disabled} className={className}>{label}</button>
    </form>
  );
  return (
    <Panel title={t("statusTitle")}>
      <p className="mb-3"><Tag tone={r.status === "published" ? "good" : r.status === "archived" ? "warn" : "neutral"}>{t(`status.${r.status}`)}</Tag></p>
      {checks.blockers.length + checks.warnings.length > 0 ? (
        <ul className="mb-3 list-disc space-y-1 pl-5 text-sm">
          {checks.blockers.map((k) => <li key={k} className="text-error">{t(`check.${k}`)}</li>)}
          {checks.warnings.map((k) => <li key={k}>{t(`check.${k}`)}</li>)}
        </ul>
      ) : <p className="mb-3 text-sm text-primary">{t("check.ready")}</p>}
      <div className="flex flex-wrap gap-2">
        {r.status !== "published" ? button("published", t("publish"), smallButton, checks.blockers.length > 0) : null}
        {r.status === "published" ? button("draft", t("unpublish")) : null}
        {r.status !== "archived" ? button("archived", t("archive"), dangerButton) : button("draft", t("restore"))}
        <Link className={smallButton} href={`/admin/products/${r.id}/preview`}>{t("preview")}</Link>
        {r.status === "published" ? <a className={smallButton} href={`/${locale}/products/${r.slug}`} target="_blank" rel="noreferrer">{t("viewOnStore")}</a> : null}
      </div>
    </Panel>
  );
}
