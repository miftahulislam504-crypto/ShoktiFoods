import type { Metadata } from "next";
import type { ReactNode } from "react";
import { NextIntlClientProvider } from "next-intl";
import { AdminNav, type NavItem } from "@/components/admin/AdminNav";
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

  const items: NavItem[] = [
    { href: "/admin", label: t("nav.dashboard") },
    { href: "/admin/orders", label: t("nav.orders") },
    { href: "/admin/products", label: t("nav.products") },
    { href: "/admin/categories", label: t("nav.categories") },
    { href: "/admin/inventory", label: t("nav.inventory") },
    { href: "/admin/pages", label: t("nav.pages") },
    { href: "/admin/banners", label: t("nav.banners") },
    { href: "/admin/settings", label: t("nav.settings") },
    { href: "/admin/reviews", label: t("nav.reviews") },
    { href: "/admin/customers", label: t("nav.customers") },
    ...(canManageStaff(role) ? [{ href: "/admin/staff", label: t("nav.staff") }] : []),
    ...(canViewAudit(role) ? [{ href: "/admin/audit", label: t("nav.audit") }] : []),
  ];

  return (
    <html lang={locale} className={fontVariables}>
      <body className="bg-white font-sans text-body antialiased">
        <AdminNav items={items} label={t("navLabel")} />
        <NextIntlClientProvider locale={locale} messages={{ admin: messages.admin, common: messages.common }}>
          <main className="mx-auto max-w-[1200px] px-5 py-8 lg:px-8">{children}</main>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
