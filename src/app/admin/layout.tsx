import type { Metadata } from "next";
import type { ReactNode } from "react";
import { NextIntlClientProvider } from "next-intl";
import type { NavGroup } from "@/components/admin/AdminNav";
import { AdminShell } from "@/components/admin/AdminShell";
import { adminT } from "@/features/admin/lang";
import { canViewAudit, canManageStaff } from "@/lib/auth/roles";
import { requireStaff } from "@/lib/auth/session";
import { fontVariables } from "@/lib/fonts";
import "../globals.css";

export const metadata: Metadata = {
  title: "ShoktiFoods Admin",
  robots: { index: false, follow: false },
};

// Admin pages live outside the /bn and /en prefixes. English is the default;
// the language toggle (on the Settings page) stores the choice in the sf_admin_lang cookie.
export default async function AdminLayout({ children }: { children: ReactNode }) {
  const { role } = await requireStaff();
  const { t, locale } = await adminT("admin");
  const messages = (await import(`@/messages/${locale}.json`)).default;

  const groups: NavGroup[] = [
    { label: t("groups.overview"), items: [{ href: "/admin", label: t("nav.dashboard"), icon: "dashboard" }] },
    {
      label: t("groups.sales"),
      items: [
        { href: "/admin/orders", label: t("nav.orders"), icon: "orders" },
        { href: "/admin/customers", label: t("nav.customers"), icon: "customers" },
        { href: "/admin/reviews", label: t("nav.reviews"), icon: "reviews" },
      ],
    },
    {
      label: t("groups.catalog"),
      items: [
        { href: "/admin/products", label: t("nav.products"), icon: "products" },
        { href: "/admin/categories", label: t("nav.categories"), icon: "categories" },
        { href: "/admin/inventory", label: t("nav.inventory"), icon: "inventory" },
      ],
    },
    {
      label: t("groups.content"),
      items: [
        { href: "/admin/banners", label: t("nav.banners"), icon: "banners" },
        { href: "/admin/pages", label: t("nav.pages"), icon: "pages" },
      ],
    },
    {
      label: t("groups.system"),
      items: [
        { href: "/admin/settings", label: t("nav.settings"), icon: "settings" },
        ...(canManageStaff(role) ? [{ href: "/admin/staff", label: t("nav.staff"), icon: "staff" as const }] : []),
        ...(canViewAudit(role) ? [{ href: "/admin/audit", label: t("nav.audit"), icon: "audit" as const }] : []),
      ],
    },
  ];

  return (
    <html lang={locale} className={fontVariables}>
      <body className="bg-page sf-ambient font-sans text-body antialiased">
        <NextIntlClientProvider locale={locale} messages={{ admin: messages.admin, common: messages.common }}>
          <AdminShell
            groups={groups}
            roleLabel={t(`roles.${role}`)}
            labels={{ menu: t("menu"), close: t("closeMenu"), navLabel: t("navLabel"), viewStore: t("viewStore"), settings: t("nav.settings") }}
          >
            {children}
          </AdminShell>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
