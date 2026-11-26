import { AdminAccountPanel } from "@/components/admin/AdminAccountPanel";
import { AnnouncementPanel, BrandStoryPanel } from "@/components/admin/SettingsPanels";
import { OwnerSettings } from "@/components/admin/OwnerSettings";
import { PageHeader, Panel } from "@/components/admin/ui";
import { adminT } from "@/features/admin/lang";
import { readAdminSettings } from "@/features/content/admin/queries";
import { canEditShopSettings } from "@/lib/auth/roles";
import { requireStaff } from "@/lib/auth/session";

export default async function AdminSettingsPage() {
  const { role } = await requireStaff();
  const { t } = await adminT("admin.settings");
  const s = await readAdminSettings(["announcement", "brand_story", "delivery", "payment_wallets", "contact"]);
  return (
    <>
      <PageHeader title={t("title")} />
      <div className="space-y-6">
        <AdminAccountPanel role={role} />
        <AnnouncementPanel value={s.announcement ?? {}} />
        <BrandStoryPanel value={s.brand_story ?? {}} />
        {canEditShopSettings(role)
          ? <OwnerSettings delivery={s.delivery ?? {}} wallets={s.payment_wallets ?? {}} contact={s.contact ?? {}} />
          : <Panel title={t("ownerOnly")}><p>{t("ownerOnlyHint")}</p></Panel>}
      </div>
    </>
  );
}
