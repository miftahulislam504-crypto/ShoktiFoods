import { BannerForm } from "@/components/admin/BannerForm";
import { PageHeader, Panel } from "@/components/admin/ui";
import { adminT } from "@/features/admin/lang";

export default async function NewBannerPage() {
  const { t } = await adminT("admin.banners");
  return (
    <>
      <PageHeader title={t("newTitle")} />
      <Panel><BannerForm /></Panel>
    </>
  );
}
