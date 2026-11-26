import { LanguageToggle } from "@/components/admin/LanguageToggle";
import { Panel } from "@/components/admin/ui";
import { adminT } from "@/features/admin/lang";
import { signOutAction } from "@/features/auth/sign-out";
import type { StaffRole } from "@/lib/auth/roles";

/**
 * The admin panel's own settings: panel name, your role, the English / Bengali switch and sign out.
 * They used to sit in a bar on top of every admin page; now they are the first block of the Settings page.
 */
export async function AdminAccountPanel({ role }: { role: StaffRole }) {
  const { t, locale } = await adminT("admin");
  const { t: ts } = await adminT("admin.settings");
  return (
    <Panel title={ts("adminAccount")}>
      <p className="mb-4 text-sm text-muted">{ts("accountHint")}</p>
      <dl className="grid gap-4 sm:grid-cols-[auto_1fr] sm:items-center sm:gap-x-8">
        <dt className="font-medium text-heading">{t("title")}</dt>
        <dd>{t("role")}: {t(`roles.${role}`)}</dd>
        <dt className="font-medium text-heading">{t("language")}</dt>
        <dd><LanguageToggle current={locale} label={t("language")} /></dd>
      </dl>
      <form action={signOutAction} className="mt-5 border-t border-line pt-5">
        <button type="submit" className="inline-flex min-h-11 items-center justify-center rounded-control border border-primary bg-white px-5 font-medium text-primary hover:bg-soft">
          {t("signOut")}
        </button>
      </form>
    </Panel>
  );
}
