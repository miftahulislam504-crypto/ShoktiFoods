import Image from "next/image";
import Link from "next/link";
import { Empty, LinkButton, linkClass, Notice, PageHeader, TableWrap, tableClass, tdClass, thClass, Tag } from "@/components/admin/ui";
import { adminT } from "@/features/admin/lang";
import { listAdminBanners } from "@/features/content/admin/queries";
import { getPublicEnv } from "@/lib/env";
import { formatDateTime } from "@/lib/format";
import { mediaPublicUrl } from "@/lib/media";

export default async function AdminBannersPage({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  const sp = await searchParams;
  const { t, locale } = await adminT("admin.banners");
  const rows = await listAdminBanners();
  const base = getPublicEnv().NEXT_PUBLIC_SUPABASE_URL;
  return (
    <>
      <PageHeader title={t("title")}><LinkButton href="/admin/banners/new">{t("new")}</LinkButton></PageHeader>
      <Notice saved={sp.saved} error={sp.error} />
      <p className="mb-3 text-sm text-muted">{t("hint")}</p>
      {rows.length === 0 ? <Empty>{t("empty")}</Empty> : (
        <TableWrap>
          <table className={tableClass}>
            <thead><tr><th className={thClass}>{t("image")}</th><th className={thClass}>{t("placement")}</th><th className={thClass}>{t("status")}</th><th className={thClass}>{t("schedule")}</th></tr></thead>
            <tbody>
              {rows.map((b) => (
                <tr key={b.id}>
                  <td className={tdClass}>
                    {b.media ? <div className="relative h-14 w-24 overflow-hidden rounded-control bg-soft"><Image src={mediaPublicUrl(base, b.media.bucket, b.media.path)} alt={b.media.alt_en} fill sizes="96px" className="object-cover" /></div> : null}
                  </td>
                  <td className={tdClass}><Link className={linkClass} href={`/admin/banners/${b.id}`}>{t(`placements.${b.placement}`)}</Link><span className="block text-sm text-muted">{(locale === "bn" ? b.title_bn : b.title_en) || "-"}</span></td>
                  <td className={tdClass}><Tag tone={b.status === "published" ? "good" : b.status === "archived" ? "warn" : "neutral"}>{t(`statuses.${b.status}`)}</Tag></td>
                  <td className={tdClass}>{b.starts_at ? formatDateTime(b.starts_at, locale) : t("always")}{b.ends_at ? <span className="block text-sm text-muted">{t("until", { date: formatDateTime(b.ends_at, locale) })}</span> : null}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableWrap>
      )}
    </>
  );
}
