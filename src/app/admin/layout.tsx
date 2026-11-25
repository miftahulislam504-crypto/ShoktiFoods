import type { Metadata } from "next";
import type { ReactNode } from "react";
import { NextIntlClientProvider } from "next-intl";
import { AdminNav, type NavItem } from "@/components/admin/AdminNav";
import { LanguageToggle } from "@/components/admin/LanguageToggle";
import { adminT } from "@/features/admin/lang";
import { signOutAction } from "@/features/auth/sign-out";
import { canViewAudit, canManageStaff } from "@/lib/auth/roles";
import { requireStaff } from "@/lib/auth/session";
import { fontVariables } from "@/lib/fonts";
import "../globals.css";

export const metadata: Metadata = {
  title: "ShoktiFoods Admin",
  robots: { index: false, follow: false },
};

// Admin pages live outside the /bn and /en prefixes. English is the default;
// the language toggle stores the choice in the sf_admin_lang cookie.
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
        <header className="border-b border-line print:hidden">
          <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-x-4 px-5 py-2 lg:px-8">
            <strong className="text-heading">{t("title")}</strong>
            <div className="flex flex-wrap items-center gap-x-4">
              <LanguageToggle current={locale} label={t("language")} />
              <span className="text-sm">{t("role")}: {t(`roles.${role}`)}</span>
              <form action={signOutAction}>
                <button type="submit" className="inline-flex min-h-11 items-center px-2 text-sm font-medium text-heading hover:text-primary">
                  {t("signOut")}
                </button>
              </form>
            </div>
          </div>
        </header>
        <AdminNav items={items} label={t("navLabel")} />
        <NextIntlClientProvider locale={locale} messages={{ admin: messages.admin, common: messages.common }}>
          <main className="mx-auto max-w-[1200px] px-5 py-8 lg:px-8">{children}</main>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
