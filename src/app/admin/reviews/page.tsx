import Link from "next/link";
import { Empty, linkClass, Notice, PageHeader, smallButton, dangerButton, Tag } from "@/components/admin/ui";
import { adminT } from "@/features/admin/lang";
import { setReviewStatusAction } from "@/features/content/admin/review-actions";
import { listReviews, REVIEW_STATUSES, type ReviewStatus } from "@/features/content/admin/queries";
import { formatDateTime, formatNumber } from "@/lib/format";

type Props = { searchParams: Promise<{ status?: string; saved?: string; error?: string }> };

export default async function AdminReviewsPage({ searchParams }: Props) {
  const sp = await searchParams;
  const { t, locale } = await adminT("admin.reviews");
  const status = (REVIEW_STATUSES as readonly string[]).includes(sp.status ?? "") ? (sp.status as ReviewStatus) : null;
  const reviews = await listReviews(status);
  const back = status ? `/admin/reviews?status=${status}` : "/admin/reviews";

  const button = (id: string, to: ReviewStatus, label: string, className = smallButton) => (
    <form action={setReviewStatusAction}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="status" value={to} />
      <input type="hidden" name="back" value={back} />
      <button type="submit" className={className}>{label}</button>
    </form>
  );

  return (
    <>
      <PageHeader title={t("title")} />
      <Notice saved={sp.saved} error={sp.error} />
      <p className="mb-3 text-sm text-muted">{t("hint")}</p>
      <nav aria-label={t("filter")} className="mb-5 flex flex-wrap gap-2">
        {[null, ...REVIEW_STATUSES].map((s) => (
          <Link key={s ?? "all"} href={s ? `/admin/reviews?status=${s}` : "/admin/reviews"} aria-current={s === status ? "page" : undefined}
            className={`${smallButton} ${s === status ? "bg-soft" : ""}`}>{s ? t(`statuses.${s}`) : t("all")}</Link>
        ))}
      </nav>
      {reviews.length === 0 ? <Empty>{t("empty")}</Empty> : (
        <ul className="space-y-3">
          {reviews.map((r) => (
            <li key={r.id} className="rounded-card border border-line p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-medium text-heading">{locale === "bn" ? r.product.nameBn : r.product.nameEn}</p>
                <Tag tone={r.status === "approved" ? "good" : r.status === "rejected" ? "warn" : "neutral"}>{t(`statuses.${r.status}`)}</Tag>
              </div>
              <p className="text-sm text-muted">{t("rating", { rating: formatNumber(r.rating, locale) })} &middot; {r.reviewer} &middot; {formatDateTime(r.createdAt, locale)}</p>
              {r.body ? <p className="mt-2 whitespace-pre-line">{r.body}</p> : null}
              {r.orderNo ? <p className="mt-2 text-sm">{t("verified")}: <Link className={linkClass} href={`/admin/orders/${r.orderNo}`}>{r.orderNo}</Link></p> : null}
              <div className="mt-3 flex flex-wrap gap-2">
                {r.status !== "approved" ? button(r.id, "approved", t("approve")) : null}
                {r.status !== "rejected" ? button(r.id, "rejected", t("reject"), dangerButton) : null}
                {r.status !== "pending" ? button(r.id, "pending", t("backToPending")) : null}
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
