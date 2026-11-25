import { notFound } from "next/navigation";
import { BannerForm } from "@/components/admin/BannerForm";
import { Notice, PageHeader, Panel } from "@/components/admin/ui";
import { adminT } from "@/features/admin/lang";
import { isUuid } from "@/features/cart/cookie";
import { getAdminBanner } from "@/features/content/admin/queries";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string; error?: string }> };

export default async function EditBannerPage({ params, searchParams }: Props) {
  const { id } = await params;
  if (!isUuid(id)) notFound();
  const sp = await searchParams;
  const { t } = await adminT("admin.banners");
  const banner = await getAdminBanner(id);
  if (!banner) notFound();
  return (
    <>
      <PageHeader title={t("editTitle")} />
      <Notice saved={sp.saved} error={sp.error} />
      <Panel><BannerForm banner={banner} /></Panel>
    </>
  );
}
