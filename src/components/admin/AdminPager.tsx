import Link from "next/link";
import { adminT } from "@/features/admin/lang";
import { formatNumber } from "@/lib/format";
import { smallButton } from "./ui";

/** Previous / next links for admin lists. `query` is the current filter string without the page number. */
export async function AdminPager({ page, total, pageSize, basePath, query }: {
  page: number;
  total: number;
  pageSize: number;
  basePath: string;
  query: string;
}) {
  const { t, locale } = await adminT("admin");
  const pages = Math.max(1, Math.ceil(total / pageSize));
  if (pages <= 1) return null;
  const href = (p: number) => `${basePath}?${query ? `${query}&` : ""}page=${p}`;
  return (
    <nav aria-label={t("pagination")} className="mt-4 flex items-center justify-between gap-3">
      {page > 1 ? <Link className={smallButton} href={href(page - 1)}>{t("previous")}</Link> : <span />}
      <span className="text-sm text-muted">{t("pageOf", { page: formatNumber(page, locale), pages: formatNumber(pages, locale) })}</span>
      {page < pages ? <Link className={smallButton} href={href(page + 1)}>{t("next")}</Link> : <span />}
    </nav>
  );
}
